import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { saveMeetingData } from '../src/server/services/meeting-administration';
import { deliverMeetingJob, renderMeetingEmail } from '../src/server/meeting-delivery';
import { runMeetingWorker } from '../src/server/meeting-worker';
import { GoogleRequestFailure, type WorkspaceGoogle } from '../src/server/google-workspace';
import { PRIVACY_POLICY_VERSION } from '../src/lib/privacy-policy-version';
import { meetingEmailSignature, meetingEmailTemplates } from '../src/lib/meeting-messages';
import type { PrismaClient } from '../src/generated/prisma/client';

type Job = { id: string; scope: string; targetId: string; registrationId: string; kind: string; state: string; dueAt: Date; attempts: number; attemptedAt: Date | null; sentAt: Date | null; providerId: string | null; lastError: string | null };
function fixture() {
  const now = new Date(), startsAt = new Date(Math.floor((now.getTime() + 172800000) / 60000) * 60000);
  const teacher = { id: randomUUID(), fullName: 'Synthetic teacher', isActive: true };
  const meeting = { id: randomUUID(), status: 'open', startsAt, endsAt: new Date(startsAt.getTime() + 3600000), format: 'online', location: null,
    mapsUrl: null, joiningInstructions: null, capacity: null, calendarState: 'ready', meetUrl: 'https://meet.google.com/abc-defg-hij', teachers: [{ teacher }] };
  const registration = () => ({ id: randomUUID(), meetingId: meeting.id, firstName: 'ნინო', email: 'synthetic@example.invalid',
    createdAt: new Date(now.getTime() - 86400000), privacyPolicyVersion: PRIVACY_POLICY_VERSION as string | null, workspaceConsentWithdrawnAt: null as Date | null,
    processingRestrictedAt: null as Date | null, retentionExpiresAt: new Date(now.getTime() + 31536000000), participantNotifiedAt: null as Date | null });
  const registrations = [registration()]; const jobs: Job[] = [], locks: string[] = [], sent: string[] = [];
  let failQueue = false, failure: GoogleRequestFailure | undefined, tail = Promise.resolve();
  const apply = (job: Job, data: Record<string, unknown>) => { const { attempts, ...rest } = data; Object.assign(job, rest); if (attempts) job.attempts += (attempts as { increment: number }).increment; return job; };
  const tx = {
    $queryRaw: async (sql: TemplateStringsArray) => { locks.push(sql.join('?')); return []; },
    $executeRaw: async () => 1,
    teacher: { findMany: async () => [teacher] },
    introductoryMeetingTeacher: { findMany: async () => [{ teacherId: teacher.id }], deleteMany: async () => ({ count: 1 }), create: async () => ({}) },
    introductoryMeeting: { findUnique: async () => meeting, findUniqueOrThrow: async () => meeting, update: async ({ data }: { data: object }) => Object.assign(meeting, data), findMany: async () => [] },
    meetingRegistration: {
      count: async () => registrations.length, findMany: async () => registrations.map(row => ({ id: row.id })),
      findUnique: async ({ where }: { where: { id: string } }) => { const row = registrations.find(row => row.id === where.id); return row ? { ...row, meeting } : null; },
      updateMany: async ({ data }: { data: object }) => { registrations.forEach(row => Object.assign(row, data)); return { count: registrations.length }; },
      update: async ({ where, data }: { where: { id: string }; data: object }) => Object.assign(registrations.find(row => row.id === where.id)!, data),
    },
    meetingDelivery: {
      upsert: async ({ create }: { create: Omit<Job, 'id' | 'attempts' | 'attemptedAt' | 'sentAt' | 'providerId' | 'lastError' | 'state'> }) => {
        if (failQueue) throw new Error('Synthetic queue failure');
        let job = jobs.find(job => job.scope === create.scope && job.targetId === create.targetId && job.kind === create.kind);
        if (!job) { job = { id: randomUUID(), state: 'pending', attempts: 0, attemptedAt: null, sentAt: null, providerId: null, lastError: null, ...create }; jobs.push(job); }
        return job;
      },
      findUnique: async ({ where }: { where: { id?: string; scope_targetId_kind?: { targetId: string; kind: string } } }) => jobs.find(job => where.id ? job.id === where.id : job.targetId === where.scope_targetId_kind?.targetId && job.kind === where.scope_targetId_kind.kind) ?? null,
      findMany: async ({ where }: { where: { dueAt: { lte: Date } } }) => jobs.filter(job => job.state === 'pending' && job.dueAt <= where.dueAt.lte), count: async () => jobs.filter(job => ['blocked', 'uncertain'].includes(job.state)).length,
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => apply(jobs.find(job => job.id === where.id)!, data),
      updateMany: async ({ where, data }: { where: { id?: string; state: string | { in: string[] }; kind?: { in: string[] } }; data: Record<string, unknown> }) => {
        const selected = jobs.filter(job => (!where.id || job.id === where.id) && (typeof where.state === 'string' ? job.state === where.state : where.state.in.includes(job.state)) && (!where.kind || where.kind.in.includes(job.kind)));
        selected.forEach(job => apply(job, data)); return { count: selected.length };
      },
    },
  };
  const db = { ...tx, $transaction: async <T>(action: (transaction: typeof tx) => Promise<T>) => {
    const previous = tail; let release!: () => void; tail = new Promise<void>(resolve => { release = resolve; }); await previous;
    const backup = structuredClone({ meeting, registrations, jobs });
    try { return await action(tx); } catch (error) { Object.assign(meeting, backup.meeting); registrations.splice(0, registrations.length, ...backup.registrations); jobs.splice(0, jobs.length, ...backup.jobs); throw error; }
    finally { release(); }
  } } as unknown as PrismaClient;
  const google: WorkspaceGoogle = { async request(url, method, body) {
    assert.equal(url, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send'); assert.equal(method, 'POST');
    if (failure) throw failure;
    sent.push(Buffer.from((body as { raw: string }).raw, 'base64url').toString()); return { id: 'synthetic_receipt' };
  } };
  const form = () => { const data = new FormData(); const local = (date: Date) => new Date(date.getTime() + 14400000).toISOString().slice(0, 16);
    Object.entries({ id: meeting.id, startsAt: local(meeting.startsAt), endsAt: local(meeting.endsAt), status: 'cancelled', format: meeting.format, location: '', mapsUrl: '', joiningInstructions: '', capacity: '' }).forEach(([key, value]) => data.set(key, value)); data.append('teacherIds', teacher.id); return data; };
  const addJob = (kind: string, state: string) => { const job: Job = { id: randomUUID(), scope: 'registration', targetId: registrations[0]!.id, registrationId: registrations[0]!.id, kind, state, dueAt: now, attempts: state === 'sent' ? 1 : 0, attemptedAt: null, sentAt: state === 'sent' ? now : null, providerId: state === 'sent' ? 'gmail_original' : null, lastError: null }; jobs.push(job); return job; };
  return { db, google, now, meeting, teacher, registrations, jobs, locks, sent, registration, form, addJob,
    failQueue: () => { failQueue = true; }, failSend: (error?: GoogleRequestFailure) => { failure = error; } };
}

test('shared cancellation wording, Georgian dates, escaped names, signature and safe clickable links work without Calendar/teacher details', async () => {
  let html = '';
  for (const format of ['online', 'in_person']) {
    const email = renderMeetingEmail({ id: 'synthetic', startsAt: new Date('2026-12-12T15:30:00+04:00'), endsAt: null, format, location: null, meetUrl: null }, 'ნინო <script>', 'cancellation');
    assert.equal(email.subject, 'გაცნობითი შეხვედრის გაუქმება'); assert(email.text.includes('12 დეკემბერი, 15:30 საათზე, გაუქმებულია.'));
    assert(email.text.endsWith(meetingEmailSignature)); assert(email.text.includes('ბოდიშს გიხდით შექმნილი უხერხულობისთვის.'));
    assert.match(email.html!, /ნინო &lt;script&gt;/); assert.match(email.html!, /href="https:\/\/www\.learntm\.ge"/); assert.match(email.html!, /href="tel:\+995511308939"/);
    assert.doesNotMatch(email.text + email.html, /meet\.google|calendar\.google|maps\/search/); assert.equal(email.replyTo, 'avtokakhiani@tmgeorgia.ge'); html = email.html!;
  }
  assert.throws(() => renderMeetingEmail({ id: 'x', startsAt: new Date(), endsAt: null, format: 'online', location: null, meetUrl: null }, 'N', 'cancellation', { ...meetingEmailTemplates, approved: false }));
  await mkdir('private/meeting-cancellation', { recursive: true });
  await writeFile('private/meeting-cancellation/email-preview.html', html);
});

test('first cancellation atomically queues all eligible participants, preserves receipts, and repeated saves preserve notices', async () => {
  const f = fixture(); f.registrations.push(f.registration());
  for (const extra of [{ processingRestrictedAt: f.now }, { workspaceConsentWithdrawnAt: f.now }, { retentionExpiresAt: new Date(0) }, { privacyPolicyVersion: null }]) f.registrations.push({ ...f.registration(), ...extra });
  const pending = f.addJob('confirmation', 'pending'), blocked = f.addJob('reminder', 'blocked'), receipt = f.addJob('confirmation', 'sent'), uncertain = f.addJob('reminder', 'uncertain');
  const history = structuredClone([receipt, uncertain]);
  assert((await saveMeetingData(f.db, f.form())).success);
  assert.equal(f.meeting.status, 'cancelled'); assert.equal(pending.state, 'cancelled'); assert.equal(blocked.state, 'cancelled'); assert.deepEqual([receipt, uncertain], history);
  const notices = f.jobs.filter(job => job.kind === 'cancellation'); assert.equal(notices.length, 2); assert(notices.every(job => job.state === 'pending'));
  assert(f.locks[0]!.includes('[teachers]')); assert(f.locks.some(sql => sql.includes('[introductory_meetings]'))); assert(f.locks.some(sql => sql.includes('[meeting_registrations]')));
  assert((await saveMeetingData(f.db, f.form())).success); assert.deepEqual(f.jobs.filter(job => job.kind === 'cancellation'), notices);
  await Promise.all([deliverMeetingJob(f.db, f.google, notices[0]!.id), deliverMeetingJob(f.db, f.google, notices[0]!.id)]);
  assert.equal(f.sent.length, 1); assert.equal(notices[0]!.state, 'sent'); assert((await saveMeetingData(f.db, f.form())).success); assert.equal(notices[0]!.state, 'sent');
  assert(f.sent[0]!.includes(`Message-ID: <learntm-${notices[0]!.id}@tmgeorgia.ge>`)); assert.doesNotMatch(f.sent[0]!, /Cc:|Bcc:/);
});

test('enqueue failure rolls back cancellation and suppression of old jobs', async () => {
  const f = fixture(); f.addJob('reminder', 'pending'); const before = structuredClone(f.jobs); f.failQueue();
  assert((await saveMeetingData(f.db, f.form())).error); assert.equal(f.meeting.status, 'open'); assert.deepEqual(f.jobs, before);
});

test('scheduled cancellation can send after the start with Calendar unavailable and no prior confirmation', async () => {
  const f = fixture(); f.meeting.startsAt = new Date(Math.floor((f.now.getTime() - 3600000) / 60000) * 60000); f.meeting.endsAt = new Date(f.meeting.startsAt.getTime() + 3600000); f.meeting.calendarState = 'pending'; f.meeting.meetUrl = null!;
  assert((await saveMeetingData(f.db, f.form())).success);
  // Cancellation is enqueued at wall-clock time, which may be a few milliseconds after the fixture clock.
  const now = new Date(Date.now() + 1000);
  await runMeetingWorker(f.db, f.google, { now, settings: { NODE_ENV: 'test', MEETING_WORKER_ENABLED: 'true', MEETING_DELIVERY_ENABLED: 'true', PRIVACY_EMAIL_DELIVERY_ENABLED: 'true' } });
  assert.equal(f.sent.length, 1); assert.equal(f.jobs[0]!.state, 'sent'); assert.equal(f.registrations[0]!.participantNotifiedAt, null);
});

test('delivery rechecks restriction, withdrawal, retention and cancelled status after enqueue', async () => {
  for (const guard of ['restricted', 'withdrawn', 'expired', 'not_cancelled']) {
    const f = fixture(); assert((await saveMeetingData(f.db, f.form())).success); const job = f.jobs[0]!;
    if (guard === 'restricted') f.registrations[0]!.processingRestrictedAt = f.now;
    if (guard === 'withdrawn') f.registrations[0]!.workspaceConsentWithdrawnAt = f.now;
    if (guard === 'expired') f.registrations[0]!.retentionExpiresAt = new Date(0);
    if (guard === 'not_cancelled') f.meeting.status = 'closed';
    await deliverMeetingJob(f.db, f.google, job.id, { now: new Date(Date.now() + 1000) }); assert.equal(f.sent.length, 0); assert.equal(job.state, 'cancelled');
  }
});

test('cancellation retains existing retry and uncertain-send duplicate protection', async () => {
  const f = fixture(); assert((await saveMeetingData(f.db, f.form())).success); const job = f.jobs[0]!;
  f.failSend(new GoogleRequestFailure(429, false)); await deliverMeetingJob(f.db, f.google, job.id, { now: new Date(Date.now() + 1000) });
  assert.equal(job.state, 'pending'); assert.equal(job.lastError, 'google_429'); const retryAt = job.dueAt;
  f.failSend(); await deliverMeetingJob(f.db, f.google, job.id, { now: retryAt }); assert.equal(job.state, 'sent'); assert.equal(job.attempts, 2); assert.equal(f.sent.length, 1);
  const uncertain = fixture(); assert((await saveMeetingData(uncertain.db, uncertain.form())).success); const unknown = uncertain.jobs[0]!;
  uncertain.failSend(new GoogleRequestFailure(0, true)); await deliverMeetingJob(uncertain.db, uncertain.google, unknown.id, { now: new Date(Date.now() + 1000) });
  assert.equal(unknown.state, 'uncertain'); uncertain.failSend(); await deliverMeetingJob(uncertain.db, uncertain.google, unknown.id, { now: new Date(Date.now() + 2000) }); assert.equal(uncertain.sent.length, 0);
});
