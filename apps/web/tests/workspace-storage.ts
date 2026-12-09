import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '../src/generated/prisma/client';
import { prepareMeetingCalendar, eventIdForMeeting } from '../src/server/meeting-calendar';
import { GoogleRequestFailure, type WorkspaceGoogle } from '../src/server/google-workspace';
import { deliverMeetingJob, enqueueMeetingDelivery } from '../src/server/meeting-delivery';
import { registerForMeeting } from '../src/server/services/meetings';
import { WORKSPACE_ACCOUNT } from '../src/server/meeting-workspace-policy';
import { acceptedConsent } from './workspace-consent-fixture';
import { registrationSubmissionSchema } from '../src/lib/meetings';
import { PRIVACY_POLICY_VERSION } from '../src/lib/privacy-policy-version';

/** Only called with the existing harness's validated throwaway SQL database. No Google requests. */
export async function qualifyWorkspaceStorage(db: PrismaClient) {
  const teacherId = (await db.teacher.findFirstOrThrow({ where: { isActive: true } })).id;
  const now = new Date(), startsAt = new Date(now.getTime() + 3 * 86400000);
  const meeting = await db.introductoryMeeting.create({ data: { teachers: { create: { teacherId } }, startsAt, endsAt: new Date(startsAt.getTime() + 3600000), format: 'online', status: 'open' } });
  const events = new Map<string, Record<string, unknown>>(); let creates = 0, lost = true;
  const calendar: WorkspaceGoogle = { async request(url, method = 'GET', body) {
    if (method === 'GET') { const event = events.get(url.split('/').at(-1)!); if (!event) throw new GoogleRequestFailure(404, false); return event; }
    assert.equal(method, 'POST'); creates++;
    const input = body as Record<string, unknown>;
    assert(!('attendees' in input)); assert.match(url, /conferenceDataVersion=1&sendUpdates=none/);
    events.set(String(input.id), { ...input, etag: 'synthetic-etag', organizer: { email: WORKSPACE_ACCOUNT },
      conferenceData: { conferenceSolution: { key: { type: 'hangoutsMeet' } }, entryPoints: [{ entryPointType: 'video', uri: 'https://meet.google.com/abc-defg-hij' }] } });
    if (lost) { lost = false; throw new GoogleRequestFailure(0, true); } return {};
  } };
  await assert.rejects(prepareMeetingCalendar(db, calendar, meeting.id));
  await Promise.all([prepareMeetingCalendar(db, calendar, meeting.id), prepareMeetingCalendar(db, calendar, meeting.id)]);
  assert.equal(creates, 1, 'Lost create response/concurrent workers must reuse one event/conference.');
  const ready = await db.introductoryMeeting.findUniqueOrThrow({ where: { id: meeting.id } });
  assert.equal(ready.calendarEventId, eventIdForMeeting(meeting.id)); assert.equal(ready.calendarState, 'ready');
  const input = (email: string) => ({ ...acceptedConsent, meetingId: meeting.id, firstName: 'Synthetic', lastName: 'Participant', email, phone: '+995511111111' });
  const registrationId = await registerForMeeting(db, input('workspace@example.invalid'));
  const confirmation = await db.meetingDelivery.findUniqueOrThrow({ where: { scope_targetId_kind: { scope: 'registration', targetId: registrationId, kind: 'confirmation' } } });
  let sends = 0;
  const gmail: WorkspaceGoogle = { async request(url, method) { assert.match(url, /gmail\/v1\/users\/me\/messages\/send$/); assert.equal(method, 'POST'); sends++; return { id: `synthetic${sends}` }; } };
  const render = () => ({ subject: 'SYNTHETIC ONLY', text: 'No real Google request or recipient.' });
  await Promise.all([deliverMeetingJob(db, gmail, confirmation.id, { render }), deliverMeetingJob(db, gmail, confirmation.id, { render })]);
  assert.equal(sends, 1); assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: confirmation.id } })).state, 'sent');
  await deliverMeetingJob(db, gmail, confirmation.id, { render }); assert.equal(sends, 1);
  const reminder = await db.meetingDelivery.findUniqueOrThrow({ where: { scope_targetId_kind: { scope: 'registration', targetId: registrationId, kind: 'reminder' } } });
  assert.equal(reminder.dueAt.getTime(), startsAt.getTime() - 86400000);
  await deliverMeetingJob(db, gmail, reminder.id, { render, now: reminder.dueAt }); assert.equal(sends, 2);

  async function fresh() {
    const id = await registerForMeeting(db, input(`${randomUUID()}@example.invalid`));
    return db.meetingDelivery.findUniqueOrThrow({ where: { scope_targetId_kind: { scope: 'registration', targetId: id, kind: 'confirmation' } } });
  }
  const uncertain = await fresh(); let attempts = 0;
  const lostSend: WorkspaceGoogle = { async request() { attempts++; throw new GoogleRequestFailure(503, true); } };
  await deliverMeetingJob(db, lostSend, uncertain.id, { render });
  await deliverMeetingJob(db, lostSend, uncertain.id, { render });
  assert.equal(attempts, 1); assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: uncertain.id } })).state, 'uncertain');
  const rejected = await fresh();
  await deliverMeetingJob(db, { async request() { throw new GoogleRequestFailure(429, false); } }, rejected.id, { render });
  const retry = await db.meetingDelivery.findUniqueOrThrow({ where: { id: rejected.id } });
  assert.equal(retry.state, 'pending'); assert(retry.dueAt > now);
  await deliverMeetingJob(db, gmail, retry.id, { render, now: retry.dueAt }); assert.equal(sends, 3);
  const restricted = await fresh();
  await db.meetingRegistration.update({ where: { id: restricted.targetId }, data: { processingRestrictedAt: now } });
  await deliverMeetingJob(db, gmail, restricted.id, { render }); assert.equal(sends, 3);
  assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: restricted.id } })).state, 'cancelled');
  const expiredReminder = await db.meetingDelivery.findFirstOrThrow({ where: { registrationId: rejected.registrationId, kind: 'reminder' } });
  await deliverMeetingJob(db, gmail, expiredReminder.id, { render, now: new Date(expiredReminder.dueAt.getTime() + 6 * 60000) });
  assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: expiredReminder.id } })).state, 'cancelled'); assert.equal(sends, 3);
  const persisted = (email: string) => ({ ...registrationSubmissionSchema.parse(input(email)), privacyPolicyVersion: PRIVACY_POLICY_VERSION });
  const late = await db.meetingRegistration.create({ data: { ...persisted('late@example.invalid'), createdAt: new Date(startsAt.getTime() - 3600000), retentionExpiresAt: new Date(startsAt.getTime() + 86400000) } });
  await db.$transaction(tx => enqueueMeetingDelivery(tx, late, startsAt));
  assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { scope_targetId_kind: { scope: 'registration', targetId: late.id, kind: 'reminder' } } })).state, 'cancelled');
  const before = await db.meetingRegistration.count();
  await assert.rejects(db.$transaction(async tx => { await tx.meetingRegistration.create({ data: { ...persisted('rollback@example.invalid'), retentionExpiresAt: startsAt } }); throw new Error('synthetic rollback'); }));
  assert.equal(await db.meetingRegistration.count(), before);
  const blocked = await fresh(); await deliverMeetingJob(db, gmail, blocked.id, { render: () => { throw new Error('Synthetic template rejection'); } }); assert.equal(sends, 3);
  assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: blocked.id } })).state, 'blocked');
  console.log('Workspace SQL passed: shared Meet/lost-response recovery, concurrent one-send, durable retry, ambiguous-send quarantine, restrictions, reminder cutoff/staleness, rollback, unapproved-template block.');
}
