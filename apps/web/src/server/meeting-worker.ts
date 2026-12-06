import type { PrismaClient } from '../generated/prisma/client';
import { prepareMeetingCalendar } from './meeting-calendar';
import { deliverMeetingJob } from './meeting-delivery';
import { corporateDeliveryEnabled, meetingDeliveryEnabled, meetingPrivacyBlocked } from './meeting-workspace-policy';
import type { WorkspaceGoogle } from './google-workspace';
import { recordMeetingWorkerHealth } from './meeting-worker-health';

export async function runMeetingWorker(db: PrismaClient, google: WorkspaceGoogle, options: { now?: Date; settings?: NodeJS.ProcessEnv } = {}) {
  const settings = options.settings || process.env, now = options.now || new Date();
  if (settings.MEETING_WORKER_ENABLED !== 'true' || meetingPrivacyBlocked(settings)) return { enabled: false };
  await db.meetingDelivery.updateMany({ where: { state: 'sending', attemptedAt: { lte: new Date(now.getTime() - 5 * 60000) } },
    data: { state: 'uncertain', lastError: 'interrupted_send' } });
  const meetings = meetingDeliveryEnabled(settings) ? await db.introductoryMeeting.findMany({ where: { startsAt: { gt: now }, endsAt: { not: null }, OR: [
    { status: 'open', calendarState: 'pending' }, { status: 'cancelled', calendarState: { not: 'cancelled' }, calendarEventId: { not: null } },
  ] }, select: { id: true }, take: 2, orderBy: { startsAt: 'asc' } }) : [];
  let calendarFailures = 0;
  for (const meeting of meetings) {
    try { await prepareMeetingCalendar(db, google, meeting.id); }
    catch { calendarFailures++; }
  }
  let checked = 0;
  const scopes = [meetingDeliveryEnabled(settings) ? 'registration' : null, corporateDeliveryEnabled(settings) ? 'corporate' : null].filter((scope): scope is string => !!scope);
  if (scopes.length) {
    const jobs = await db.meetingDelivery.findMany({ where: { scope: { in: scopes }, state: 'pending', dueAt: { lte: now } },
      select: { id: true }, take: 5, orderBy: { dueAt: 'asc' } });
    for (const job of jobs) { await deliverMeetingJob(db, google, job.id, { now }); checked++; }
  }
  const attention = await db.meetingDelivery.count({ where: { state: { in: ['uncertain', 'blocked'] } } });
  await recordMeetingWorkerHealth(db, calendarFailures === 0 && attention === 0);
  return { enabled: true, calendarChecked: meetings.length, calendarFailures, deliveryChecked: checked, operatorAttention: attention,
    deliveryEnabled: meetingDeliveryEnabled(settings) };
}
