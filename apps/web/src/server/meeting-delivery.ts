import type { Prisma, PrismaClient } from '../generated/prisma/client';
import { formatMeetingDate } from '../lib/meetings';
import { corporateEmailTemplates, meetingEmailTemplates } from '../lib/meeting-messages';
import { GoogleRequestFailure, type WorkspaceGoogle } from './google-workspace';
import { meetingLinks, reminderDue, reminderIsCurrent, WORKSPACE_ACCOUNT, MEETING_ZONE } from './meeting-workspace-policy';

import { renderCommunication, gmailMessage as encodeGmail, type EmailContent } from './communication-email';
import { hasWorkspaceRequest } from './workspace-processing';
import { teacherNames } from '../lib/meeting-teachers';
import { meetingDisplayAddress } from '../content/location';

type Transaction = Prisma.TransactionClient;
export async function enqueueMeetingCancellation(tx: Transaction, meetingId: string, now: Date) {
  // Caller holds the meeting lock. Serialize each eligibility check with privacy restriction/erasure.
  const registrations = await tx.meetingRegistration.findMany({ where: { meetingId }, select: { id: true }, orderBy: { id: 'asc' } });
  for (const identity of registrations) {
    await tx.$queryRaw`SELECT [id] FROM [dbo].[meeting_registrations] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${identity.id}`;
    const registration = await tx.meetingRegistration.findUnique({ where: { id: identity.id } });
    if (!registration || !hasWorkspaceRequest(registration) || registration.processingRestrictedAt || registration.retentionExpiresAt <= now) continue;
    await tx.meetingDelivery.upsert({ where: { scope_targetId_kind: { scope: 'registration', targetId: registration.id, kind: 'cancellation' } }, update: {},
      create: { scope: 'registration', targetId: registration.id, registrationId: registration.id, kind: 'cancellation', dueAt: now } });
  }
}

export async function enqueueMeetingDelivery(tx: Transaction, registration: { id: string; createdAt: Date; participantNotifiedAt?: Date | null }, startsAt: Date) {
  const due = reminderDue(startsAt, registration.createdAt);
  for (const kind of ['confirmation', 'reminder']) {
    await tx.meetingDelivery.upsert({ where: { scope_targetId_kind: { scope: 'registration', targetId: registration.id, kind } }, update: {},
      create: { scope: 'registration', targetId: registration.id, registrationId: registration.id, kind, dueAt: kind === 'confirmation' ? registration.createdAt : due || registration.createdAt,
        state: kind === 'confirmation' && registration.participantNotifiedAt ? 'sent' : kind === 'reminder' && !due ? 'cancelled' : 'pending',
        sentAt: kind === 'confirmation' ? registration.participantNotifiedAt : null,
        lastError: kind === 'reminder' && !due ? 'late_registration' : null } });
  }
}

export function renderMeetingEmail(meeting: Parameters<typeof meetingLinks>[0] & { teachers?: { teacher: { fullName: string } }[] }, firstName: string, kind: string, templates = meetingEmailTemplates) {
  if (!templates.approved) throw new Error('Approved email templates required');
  if (kind === 'cancellation') {
    const template = templates.cancellation;
    if (!template.subject.trim() || /[\r\n]/.test(template.subject) || !['firstName', 'date', 'time'].every(key => template.text.includes(`{{${key}}}`))) throw new Error('Invalid cancellation template');
    return renderCommunication(template, { firstName,
      date: new Intl.DateTimeFormat('ka-GE', { timeZone: MEETING_ZONE, month: 'long', day: 'numeric' }).format(meeting.startsAt),
      time: new Intl.DateTimeFormat('ka-GE', { timeZone: MEETING_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(meeting.startsAt) });
  }
  const names = teacherNames(meeting.teachers || []);
  if (!names.length) throw new Error('Assigned meeting teachers required');
  const links = meetingLinks(meeting);
  const durationMinutes = (meeting.endsAt!.getTime() - meeting.startsAt.getTime()) / 60_000;
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) throw new Error('Invalid meeting duration');
  const hours = Math.floor(durationMinutes / 60), minutes = durationMinutes % 60;
  const duration = [hours ? `${hours} საათი` : '', minutes ? `${minutes} წუთი` : ''].filter(Boolean).join(' ');
  const template = meeting.format === 'online'
    ? kind === 'confirmation' ? templates.onlineConfirmation : templates.onlineReminder
    : kind === 'confirmation' ? templates.inPersonConfirmation : templates.inPersonReminder;
  if (!template.subject.trim() || !template.text.trim() || /[\r\n]/.test(template.subject)) throw new Error('Invalid approved template');
  const dateFields = template.text.includes('{{dateTime}}') ? ['dateTime'] : ['date', 'time'];
  const required = [...dateFields, ...(meeting.format === 'online' ? ['meetUrl', 'calendarUrl'] : ['address', 'mapsUrl', 'calendarUrl'])];
  if (required.some(key => !template.text.includes(`{{${key}}}`))) throw new Error('Required meeting details missing from template');
  const values: Record<string, string> = { firstName, dateTime: formatMeetingDate(meeting.startsAt), meetUrl: meeting.meetUrl || '',
    date: new Intl.DateTimeFormat('ka-GE', { timeZone: MEETING_ZONE, month: 'long', day: 'numeric' }).format(meeting.startsAt),
    time: new Intl.DateTimeFormat('ka-GE', { timeZone: MEETING_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(meeting.startsAt),
    duration, address: meetingDisplayAddress(meeting.location) || '', ...links };
  return renderCommunication(template, values);
}

export function gmailMessage(id: string, to: string, subject: string, text: string, html?: string) {
  return encodeGmail(id, to, { subject, text, html });
}

export async function enqueueCorporateDelivery(tx: Transaction, inquiry: { id: string; createdAt: Date; adminNotifiedAt: Date | null; adminEmailId: string | null }) {
  for (const kind of ['confirmation', 'administrator']) {
    await tx.meetingDelivery.upsert({ where: { scope_targetId_kind: { scope: 'corporate', targetId: inquiry.id, kind } }, update: {},
      create: { scope: 'corporate', targetId: inquiry.id, corporateInquiryId: inquiry.id, kind, dueAt: inquiry.createdAt,
        state: kind === 'administrator' && inquiry.adminNotifiedAt ? 'sent' : 'pending',
        sentAt: kind === 'administrator' ? inquiry.adminNotifiedAt : null, providerId: kind === 'administrator' ? inquiry.adminEmailId : null } });
  }
}

export function renderCorporateEmail(inquiry: { name: string; organization: string; email: string; phone: string; contactMethod: string; message: string; id: string }, kind: string) {
  if (!corporateEmailTemplates.approved) throw new Error('Approved corporate wording required');
  const origin = process.env.NODE_ENV === 'production' ? new URL(process.env.SITE_URL || '') : new URL('https://www.learntm.ge');
  if (origin.origin !== 'https://www.learntm.ge') throw new Error('Approved production origin required');
  const adminUrl = new URL('/admin/inquiries/' + inquiry.id, origin).href;
  const message = renderCommunication(kind === 'confirmation' ? corporateEmailTemplates.confirmation : corporateEmailTemplates.administrator,
    { firstName: inquiry.name, name: inquiry.name, organization: inquiry.organization, email: inquiry.email, phone: inquiry.phone, contactMethod: inquiry.contactMethod, message: inquiry.message, adminUrl }, kind === 'administrator');
  return { ...message, replyTo: kind === 'administrator' ? inquiry.email : WORKSPACE_ACCOUNT };
}

export async function deliverMeetingJob(db: PrismaClient, google: WorkspaceGoogle, id: string,
  options: { now?: Date; render?: typeof renderMeetingEmail } = {}) {
  const now = options.now || new Date();
  const claimed = await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT [id] FROM [dbo].[meeting_deliveries] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
    const job = await tx.meetingDelivery.findUnique({ where: { id } });
    if (!job || job.state !== 'pending' || job.dueAt > now) return false;
    await tx.meetingDelivery.update({ where: { id }, data: { state: 'sending', attemptedAt: now, attempts: { increment: 1 } } });
    return true;
  });
  if (!claimed) return;
  try {
    await db.$transaction(async tx => {
      const job = await tx.meetingDelivery.findUnique({ where: { id } });
      if (!job || job.state !== 'sending') return;
      let message: EmailContent, recipient: string;
      if (job.scope === 'corporate') {
        if (!job.corporateInquiryId) throw new Error('Invalid corporate job');
        await tx.$queryRaw`SELECT [id] FROM [dbo].[corporate_inquiries] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${job.corporateInquiryId}`;
        const inquiry = await tx.corporateInquiry.findUnique({ where: { id: job.corporateInquiryId } });
        if (!inquiry || !hasWorkspaceRequest(inquiry) || inquiry.processingRestrictedAt || inquiry.retentionExpiresAt <= now) {
          await tx.meetingDelivery.update({ where: { id }, data: { state: 'cancelled', lastError: 'no_longer_eligible' } }); return;
        }
        try { message = renderCorporateEmail(inquiry, job.kind); } catch {
          await tx.meetingDelivery.update({ where: { id }, data: { state: 'blocked', lastError: 'template_not_ready' } }); return;
        }
        recipient = job.kind === 'administrator' ? WORKSPACE_ACCOUNT : inquiry.email;
      } else {
        if (!job.registrationId) throw new Error('Invalid meeting job');
      const identity = await tx.meetingRegistration.findUnique({ where: { id: job.registrationId! }, select: { meetingId: true } });
      if (!identity) return;
      // Meeting -> registration -> delivery, consistent with administration and registration.
      // Erasure/restriction holds the same registration lock until acknowledged.
      await tx.$queryRaw`SELECT [id] FROM [dbo].[introductory_meetings] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${identity.meetingId}`;
      await tx.$queryRaw`SELECT [id] FROM [dbo].[meeting_registrations] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${job.registrationId}`;
      const registration = await tx.meetingRegistration.findUnique({ where: { id: job.registrationId }, include: { meeting: { include: { teachers: { include: { teacher: true } } } } } });
      if (!registration) return;
      const meeting = registration.meeting;
      const staleReminder = job.kind === 'reminder' && !reminderIsCurrent(meeting.startsAt, registration.createdAt, now);
      const cancellation = job.kind === 'cancellation';
      const prohibited = !hasWorkspaceRequest(registration) || registration.processingRestrictedAt || registration.retentionExpiresAt <= now
        || (cancellation ? meeting.status !== 'cancelled' : meeting.startsAt <= now || !['open', 'closed'].includes(meeting.status) || staleReminder);
      if (prohibited) {
        await tx.meetingDelivery.update({ where: { id }, data: { state: 'cancelled', lastError: 'no_longer_eligible' } }); return;
      }
      if (!cancellation && meeting.calendarState !== 'ready') {
        await tx.meetingDelivery.update({ where: { id }, data: { state: 'pending', lastError: 'calendar_not_ready' } }); return;
      }
      if (job.kind === 'reminder') {
        const confirmation = await tx.meetingDelivery.findUnique({ where: { scope_targetId_kind: { scope: 'registration', targetId: registration.id, kind: 'confirmation' } } });
        if (confirmation?.state !== 'sent') {
          await tx.meetingDelivery.update({ where: { id }, data: { state: 'cancelled', lastError: 'confirmation_not_sent' } }); return;
        }
      }

      try { recipient = registration.email; message = (options.render || renderMeetingEmail)(meeting, registration.firstName, job.kind); }
      catch {
        await tx.meetingDelivery.update({ where: { id }, data: { state: 'blocked', lastError: 'template_not_ready' } }); return;
      }
      }
      let raw: string;
      try { raw = encodeGmail(job.id, recipient, message); }
      catch {
        await tx.meetingDelivery.update({ where: { id }, data: { state: 'blocked', lastError: 'message_invalid' } }); return;
      }
      try {
        const result = await google.request('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', 'POST', {
          raw,
        });
        if (typeof result.id !== 'string' || !/^[\w-]{1,80}$/.test(result.id)) throw new GoogleRequestFailure(0, true);
        await tx.meetingDelivery.update({ where: { id }, data: { state: 'sent', sentAt: now, providerId: `gmail_${result.id}`, lastError: null } });
        if (job.scope === 'registration' && job.kind === 'confirmation') await tx.meetingRegistration.update({ where: { id: job.registrationId! }, data: { participantNotifiedAt: now } });
        if (job.scope === 'corporate' && job.kind === 'administrator') await tx.corporateInquiry.update({ where: { id: job.corporateInquiryId! }, data: { adminNotifiedAt: now, adminEmailId: `gmail_${result.id}` } });
      } catch (error) {
        const certainRejection = error instanceof GoogleRequestFailure && !error.uncertain;
        const retryable = certainRejection && [401, 429].includes(error.status);
        await tx.meetingDelivery.update({ where: { id }, data: {
          state: retryable && job.attempts < 5 ? 'pending' : certainRejection ? 'blocked' : 'uncertain',
          dueAt: retryable ? new Date(now.getTime() + Math.min(3600000, 60000 * 2 ** job.attempts)) : job.dueAt,
          lastError: certainRejection ? `google_${error.status}` : 'send_outcome_unknown',
        } });
      }
    }, { maxWait: 10000, timeout: 30000 });
  } catch {
    // Commit failure may follow a successful send. Preserve durable send intent; never requeue it.
    await db.meetingDelivery.updateMany({ where: { id, state: 'sending' }, data: { state: 'uncertain', lastError: 'transaction_outcome_unknown' } });
  }
}

export async function meetingDeliveryReceipts(tx: Transaction, targetId: string, scope = 'registration') {
  const jobs = await tx.meetingDelivery.findMany({ where: { scope, targetId } });
  return jobs.flatMap(job => job.providerId ? [job.providerId, `gmail_message_${job.id}`]
    : ['sending', 'uncertain'].includes(job.state) ? [`gmail_pending_${job.id}`] : []);
}
