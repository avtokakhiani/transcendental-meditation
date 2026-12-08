import type { PrismaClient } from '../generated/prisma/client';
import { GoogleRequestFailure, type WorkspaceGoogle } from './google-workspace';
import { MEETING_ZONE, WORKSPACE_ACCOUNT } from './meeting-workspace-policy';

const EVENTS = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
export const eventIdForMeeting = (id: string) => `learntm${id.replaceAll('-', '').toLowerCase()}`;

export async function prepareMeetingCalendar(db: PrismaClient, google: WorkspaceGoogle, id: string) {
  return db.$transaction(async tx => {
    await tx.$queryRaw`SELECT [id] FROM [dbo].[introductory_meetings] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
    const meeting = await tx.introductoryMeeting.findUnique({ where: { id } });
    if (!meeting || meeting.status === 'draft' || meeting.startsAt <= new Date() || meeting.calendarState === 'ready' && meeting.status !== 'cancelled') return;
    if (!meeting.endsAt || meeting.endsAt <= meeting.startsAt) return;
    const eventId = eventIdForMeeting(id), url = `${EVENTS}/${eventId}`;
    if (meeting.calendarEventId && meeting.calendarEventId !== eventId) throw new Error('Calendar identity mismatch');
    let event: Record<string, unknown> | undefined;
    try { event = await google.request(url); }
    catch (error) { if (!(error instanceof GoogleRequestFailure && error.status === 404)) throw error; }
    const verifyEvent = (event: Record<string, unknown>) => {
      const marker = event.extendedProperties as { private?: { learntmMeeting?: string } } | undefined;
      const organizer = event.organizer as { email?: string } | undefined;
      if (event.id !== eventId || marker?.private?.learntmMeeting !== id || organizer?.email !== WORKSPACE_ACCOUNT
        || !event.etag || Array.isArray(event.attendees) && event.attendees.length) throw new Error('Unrecognized Calendar event');
    };
    if (event) verifyEvent(event);
    if (meeting.status === 'cancelled') {
      if (event && event.status !== 'cancelled') await google.request(`${url}?sendUpdates=none`, 'DELETE', undefined, { 'If-Match': String(event.etag) });
      await tx.introductoryMeeting.update({ where: { id }, data: { calendarEventId: eventId, calendarState: 'cancelled', meetUrl: null } });
      return;
    }
    if (event?.status === 'cancelled') throw new Error('Organizer event was deleted; operator reconciliation required');
    const body = { summary: 'learnTM.ge', start: { dateTime: meeting.startsAt.toISOString(), timeZone: MEETING_ZONE },
      end: { dateTime: meeting.endsAt.toISOString(), timeZone: MEETING_ZONE }, location: meeting.format === 'in_person' ? meeting.location : undefined,
      ...(meeting.format === 'in_person' ? { description: meeting.mapsUrl || '' } : {}),
      visibility: 'private', guestsCanInviteOthers: false, guestsCanSeeOtherGuests: false,
      reminders: { useDefault: false, overrides: [] }, extendedProperties: { private: { learntmMeeting: id } },
      ...(meeting.format === 'online' ? { conferenceData: { createRequest: { requestId: `meet-${id}`, conferenceSolutionKey: { type: 'hangoutsMeet' } } } } : {}),
    };
    if (!event) {
      // A lost response never generates another identity: the next run GETs this exact event first.
      await google.request(`${EVENTS}?conferenceDataVersion=1&sendUpdates=none`, 'POST', { id: eventId, ...body });
      event = await google.request(url);
      verifyEvent(event);
    }
    const start = event.start as { dateTime?: string }, end = event.end as { dateTime?: string };
    if (Date.parse(start?.dateTime || '') !== meeting.startsAt.getTime() || Date.parse(end?.dateTime || '') !== meeting.endsAt.getTime()
      || meeting.format === 'in_person' && (event.location !== meeting.location || Boolean(event.conferenceData) || (event.description || '') !== (meeting.mapsUrl || ''))
      || meeting.format === 'online' && event.location) {
      const count = await tx.meetingRegistration.count({ where: { meetingId: id } });
      if (count) throw new Error('Registered meeting changed; operator reconciliation required');
      await google.request(`${url}?conferenceDataVersion=1&sendUpdates=none`, 'PATCH', {
        ...body, location: meeting.format === 'online' ? '' : meeting.location,
        ...(meeting.format === 'online' && event.location ? { description: '' } : {}),
        ...(meeting.format === 'in_person' ? { conferenceData: null } : {}),
      }, { 'If-Match': String(event.etag) });
      await tx.introductoryMeeting.update({ where: { id }, data: { calendarState: 'pending', calendarEventId: eventId } });
      return;
    }
    const conference = event.conferenceData as { conferenceSolution?: { key?: { type?: string } }; createRequest?: { status?: { statusCode?: string } }; entryPoints?: { entryPointType?: string; uri?: string }[] } | undefined;
    if (conference?.createRequest?.status?.statusCode === 'failure') throw new Error('Meet generation failed');
    const meetUrl = conference?.entryPoints?.find(p => p.entryPointType === 'video')?.uri;
    const ready = meeting.format === 'in_person' || conference?.conferenceSolution?.key?.type === 'hangoutsMeet'
      && typeof meetUrl === 'string' && /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(meetUrl);
    await tx.introductoryMeeting.update({ where: { id }, data: { calendarEventId: eventId, calendarState: ready ? 'ready' : 'pending',
      meetUrl: meeting.format === 'online' && ready ? meetUrl : null } });
  }, { maxWait: 10000, timeout: 45000 });
}
