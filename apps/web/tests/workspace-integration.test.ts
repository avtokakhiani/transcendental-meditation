import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { encryptedWorkspaceTokenStore } from '../src/server/workspace-token-store';
import { meetingLinks, reminderDue, DAY_MS, WORKSPACE_ACCOUNT, meetingPrivacyBlocked, meetingDeliveryEnabled } from '../src/server/meeting-workspace-policy';
import { verifyWorkspaceScopes, WORKSPACE_SCOPES } from '../src/server/google-workspace';
import { gmailMessage, renderMeetingEmail } from '../src/server/meeting-delivery';
import { meetingWorkerSignature, verifyMeetingWorker } from '../src/server/meeting-worker-auth';
import { publicMeetingRegistrationEnabled } from '../src/lib/meeting-registration-policy';
import { meetingEmailTemplates, meetingMessages } from '../src/lib/meeting-messages';
import { prepareMeetingCalendar, eventIdForMeeting } from '../src/server/meeting-calendar';
import type { PrismaClient } from '../src/generated/prisma/client';
import { GoogleRequestFailure, type WorkspaceGoogle } from '../src/server/google-workspace';

test('activated public registration still requires independent delivery readiness', () => {
  assert.equal(publicMeetingRegistrationEnabled(), true);
  assert.equal(meetingEmailTemplates.approved, true);
  assert.equal(meetingMessages.approved, true);
  assert.equal(meetingDeliveryEnabled({ NODE_ENV: 'production', MEETING_DELIVERY_ENABLED: 'true' }), false);
  assert.equal(meetingPrivacyBlocked({ NODE_ENV: 'production' }), true);
  verifyWorkspaceScopes(WORKSPACE_SCOPES);
  assert.throws(() => verifyWorkspaceScopes(WORKSPACE_SCOPES.slice(0, 3)));
  assert.throws(() => verifyWorkspaceScopes([...WORKSPACE_SCOPES, 'https://www.googleapis.com/auth/gmail.readonly']));
});

test('24-hour scheduling suppresses late registrations at the exact cutoff', () => {
  const startsAt = new Date('2026-12-12T15:00:00+04:00');
  assert.equal(reminderDue(startsAt, new Date(startsAt.getTime() - DAY_MS - 1))?.getTime(), startsAt.getTime() - DAY_MS);
  assert.equal(reminderDue(startsAt, new Date(startsAt.getTime() - DAY_MS)), null);
  assert.equal(reminderDue(startsAt, new Date(startsAt.getTime() - 1)), null);
});

test('online and in-person content stays separate; Calendar links carry Tbilisi and exact UTC instants', () => {
  const meeting = { teachers: [{ teacher: { fullName: 'Synthetic Teacher' } }], id: 'synthetic', startsAt: new Date('2026-12-12T15:00:00+04:00'), endsAt: new Date('2026-12-12T16:00:00+04:00'),
    format: 'online', meetUrl: 'https://meet.google.com/abc-defg-hij', location: null };
  const calendar = new URL(meetingLinks(meeting).calendarUrl);
  assert.equal(calendar.searchParams.get('ctz'), 'Asia/Tbilisi');
  assert.equal(calendar.searchParams.get('dates'), '20261212T110000Z/20261212T120000Z');
  const synthetic = { approved: true,
    onlineConfirmation: { subject: 'SYNTHETIC ONLINE CONFIRM', text: '{{teacherLabel}} {{teacherNames}} {{dateTime}} {{meetUrl}} {{calendarUrl}}' },
    onlineReminder: { subject: 'SYNTHETIC ONLINE REMINDER', text: '{{teacherLabel}} {{teacherNames}} {{dateTime}} {{meetUrl}} {{calendarUrl}}' },
    inPersonConfirmation: { subject: 'SYNTHETIC IN PERSON CONFIRM', text: '{{teacherLabel}} {{teacherNames}} {{dateTime}} {{address}} {{mapsUrl}} {{calendarUrl}}' },
    inPersonReminder: { subject: 'SYNTHETIC IN PERSON REMINDER', text: '{{teacherLabel}} {{teacherNames}} {{dateTime}} {{address}} {{mapsUrl}} {{calendarUrl}}' } };
  for (const kind of ['confirmation', 'reminder']) {
    assert.match(renderMeetingEmail(meeting, 'Synthetic', kind, synthetic).text, /meet.google.com/);
    const result = renderMeetingEmail({ ...meeting, format: 'in_person', meetUrl: null, location: 'SYNTHETIC ADDRESS' }, 'Synthetic', kind, synthetic);
    assert.match(result.text, /SYNTHETIC ADDRESS/); assert.match(result.text, /google.com\/maps/); assert.doesNotMatch(result.text, /meet.google.com/);
  }
  assert.throws(() => renderMeetingEmail(meeting, 'Synthetic', 'confirmation', { ...synthetic, approved: false }));
  assert.throws(() => renderMeetingEmail(meeting, 'Synthetic', 'confirmation', { ...synthetic, onlineConfirmation: { subject: 'SYNTHETIC', text: '{{dateTime}}' } }));
});

test('Gmail MIME uses only the approved sender, individual recipients and stable reconciliation identity', () => {
  const text = Buffer.from(gmailMessage('synthetic-job', 'test@example.invalid', 'SYNTHETIC', 'synthetic body'), 'base64url').toString();
  assert.match(text, new RegExp(WORKSPACE_ACCOUNT)); assert.match(text, /To: test@example.invalid/);
  assert.match(text, /Message-ID: <learntm-synthetic-job@tmgeorgia.ge>/);
  assert.doesNotMatch(text, /Cc:|Bcc:/);
  assert.throws(() => gmailMessage('synthetic-job', 'test@example.invalid\r\nBcc: hidden@example.invalid', 'bad', 'bad'));
});

test('worker signatures are purpose-bound, short-lived and reject tampering', () => {
  const secret = 'synthetic-worker-secret-at-least-32-characters', now = 1800000000000;
  const signature = meetingWorkerSignature(String(now), secret);
  assert(verifyMeetingWorker(String(now), signature, secret, now));
  assert(!verifyMeetingWorker(String(now), signature, secret, now + 60001));
  assert(!verifyMeetingWorker(String(now), signature, secret + 'wrong', now));
  assert(!verifyMeetingWorker(String(now), 'not-a-signature', secret, now));
});

test('offline grant survives a fresh store, is authenticated-encrypted and rejects wrong keys/tampering', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'learntm-workspace-custody-'));
  const file = path.join(dir, 'token.enc'), secret = randomBytes(32).toString('hex');
  const grant = { email: WORKSPACE_ACCOUNT, refreshToken: 'SYNTHETIC-NOT-A-GOOGLE-TOKEN', scopes: WORKSPACE_SCOPES };
  try {
    assert.equal(await encryptedWorkspaceTokenStore(file, secret).load(), null);
    await encryptedWorkspaceTokenStore(file, secret).save(grant);
    const bytes = await readFile(file); assert(!bytes.includes(Buffer.from(grant.refreshToken)));
    assert.deepEqual(await encryptedWorkspaceTokenStore(file, secret).load(), grant);
    await assert.rejects(encryptedWorkspaceTokenStore(file, secret + 'wrong').load());
    bytes[bytes.length - 1] = bytes[bytes.length - 1]! ^ 1; await writeFile(file, bytes);
    await assert.rejects(encryptedWorkspaceTokenStore(file, secret).load());
    await assert.rejects(encryptedWorkspaceTokenStore(file, secret).save({ ...grant, email: 'stranger@example.invalid' }));
  } finally {
    assert.equal(path.dirname(dir), path.resolve(tmpdir()));
    await rm(dir, { recursive: true, force: true });
  }
});

test('in-person Calendar events have no Meet or guest invitations; cancellation only deletes the recognized organizer event', async () => {
  const meeting = { id: '11111111-1111-4111-8111-111111111111', startsAt: new Date(Date.now() + 86400000),
    endsAt: new Date(Date.now() + 90000000), status: 'open', format: 'in_person', location: 'SYNTHETIC ADDRESS',
    calendarState: 'pending', calendarEventId: null as string | null, meetUrl: null };
  let event: Record<string, unknown> | undefined, creates = 0, deletes = 0;
  const tx = { $queryRaw: async () => [], introductoryMeeting: {
    findUnique: async () => meeting,
    update: async ({ data }: { data: Partial<typeof meeting> }) => { Object.assign(meeting, data); return meeting; },
  } };
  const db = { $transaction: async (action: (value: typeof tx) => unknown) => action(tx) } as unknown as PrismaClient;
  const google: WorkspaceGoogle = { async request(url, method = 'GET', body, headers) {
    if (method === 'GET') { if (!event) throw new GoogleRequestFailure(404, false); return event; }
    if (method === 'DELETE') { assert.equal(headers?.['If-Match'], 'synthetic-etag'); deletes++; return {}; }
    assert.equal(method, 'POST'); const input = body as Record<string, unknown>;
    assert(!('conferenceData' in input)); assert(!('attendees' in input)); assert.equal(input.location, meeting.location);
    assert.match(url, /sendUpdates=none/); creates++;
    event = { ...input, organizer: { email: WORKSPACE_ACCOUNT }, etag: 'synthetic-etag' }; return event;
  } };
  await prepareMeetingCalendar(db, google, meeting.id); assert.equal(meeting.calendarState, 'ready'); assert.equal(meeting.meetUrl, null);
  await prepareMeetingCalendar(db, google, meeting.id); assert.equal(creates, 1);
  assert.equal(meeting.calendarEventId, eventIdForMeeting(meeting.id));
  meeting.status = 'cancelled'; event!.organizer = { email: 'wrong@example.invalid' };
  await assert.rejects(prepareMeetingCalendar(db, google, meeting.id)); assert.equal(deletes, 0);
  event!.organizer = { email: WORKSPACE_ACCOUNT }; await prepareMeetingCalendar(db, google, meeting.id);
  assert.equal(deletes, 1); assert.equal(meeting.calendarState, 'cancelled');
});
