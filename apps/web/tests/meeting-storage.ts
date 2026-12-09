import { createPrismaClient } from '../src/server/sql-client.mjs';
// Integration test uses its own throwaway database; it never schedules public meetings.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { listMeetings, MeetingUnavailable, registerForMeeting } from '../src/server/services/meetings';
import { registrationSchema, registrationSubmissionSchema } from '../src/lib/meetings';
import { acceptedConsent } from './workspace-consent-fixture';
import { qualifyWorkspaceStorage } from './workspace-storage';

async function main() {
process.loadEnvFile('.env');
const sourceUrl = process.env.DATABASE_URL!;
assert.ok(/database=[^;]+/i.test(sourceUrl), 'Expected SQL Server database parameter.');
const database = `tm_meetings_test_${randomUUID().replaceAll('-', '')}`;
assert.match(database, /^tm_meetings_test_[a-f0-9]{32}$/);
const testUrl = sourceUrl.replace(/database=[^;]+/i, `database=${database}`);
const admin = createPrismaClient({ url: sourceUrl });
const db = createPrismaClient({ url: testUrl });
try {
  await admin.$executeRawUnsafe(`CREATE DATABASE [${database}]`);
  execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: testUrl }, stdio: 'pipe',
  });
  const tomorrow = new Date(Date.now() + 86400000);
  const teacherId = (await db.teacher.findFirstOrThrow({ where: { isActive: true } })).id;
  const meeting = await db.introductoryMeeting.create({ data: {
    teachers: { create: { teacherId } },
    startsAt: tomorrow, endsAt: new Date(tomorrow.getTime() + 3600000), calendarState: 'ready', meetUrl: 'https://meet.google.com/abc-defg-hij', format: 'online', status: 'open', capacity: 2, joiningInstructions: 'PRIVATE TEST INSTRUCTIONS',
  } });
  const input = (email: string) => registrationSubmissionSchema.parse({ ...acceptedConsent, meetingId: meeting.id, firstName: 'Test', lastName: 'Participant', email, phone: '+995511111111' });
  const submissions = await Promise.allSettled(Array.from({ length: 6 }, (_, i) => registerForMeeting(db, input(`person${i}@example.invalid`))));
  assert.equal(submissions.filter(result => result.status === 'fulfilled').length, 2, 'Concurrent requests must not overbook.');
  assert.equal(await db.meetingRegistration.count({ where: { meetingId: meeting.id } }), 2);
  const saved = await db.meetingRegistration.findFirstOrThrow({ where: { meetingId: meeting.id } });
  await Promise.all(Array.from({ length: 4 }, () => registerForMeeting(db, input(saved.email.toUpperCase()))));
  assert.equal(await db.meetingRegistration.count(), 2, 'Normalized duplicate submissions must not consume seats.');
  const future = await db.introductoryMeeting.create({ data: { teachers: { create: { teacherId } }, startsAt: new Date(tomorrow.getTime() + 86400000), endsAt: new Date(tomorrow.getTime() + 90000000), calendarState: 'ready', format: 'in_person', location: 'TEST LOCATION', status: 'closed' } });
  const deadline = await db.introductoryMeeting.create({ data: { teachers: { create: { teacherId } }, startsAt: tomorrow, endsAt: new Date(tomorrow.getTime() + 3600000), calendarState: 'ready', format: 'online', status: 'open', registrationClosesAt: new Date(Date.now() - 1000) } });
  const draft = await db.introductoryMeeting.create({ data: { teachers: { create: { teacherId } }, startsAt: tomorrow, format: 'online', status: 'draft' } });
  const past = await db.introductoryMeeting.create({ data: { teachers: { create: { teacherId } }, startsAt: new Date(Date.now() - 1000), format: 'online', status: 'open' } });
  for (const unavailable of [future, deadline, draft, past]) {
    await assert.rejects(registerForMeeting(db, { ...input('blocked@example.invalid'), meetingId: unavailable.id }), MeetingUnavailable);
  }
  const publicMeetings = await listMeetings(db);
  assert.equal(publicMeetings.length, 3);
  assert.equal(publicMeetings.find(value => value.id === meeting.id)?.availability, 'full');
  assert.equal(publicMeetings.find(value => value.id === deadline.id)?.availability, 'closed');
  assert.equal(publicMeetings.at(-1)?.id, future.id);
  const serialized = JSON.stringify(publicMeetings);
  assert.ok(!serialized.includes(saved.email) && !serialized.includes('PRIVATE TEST INSTRUCTIONS'));
  assert.ok(!registrationSchema.safeParse({ ...input('valid@example.invalid'), phone: '---' }).success);
  assert.ok(!registrationSchema.safeParse({ ...input('valid@example.invalid'), firstName: ' ' }).success);
  assert.equal(await db.meetingDelivery.count(), 4, 'Duplicate registration retries must not duplicate jobs.');
  await qualifyWorkspaceStorage(db);
  console.log('Passed: SQL concurrency/capacity, normalized duplicates, deadlines, past/draft exclusion, chronology, privacy, validation, durable Workspace delivery/calendar qualification.');
} finally {
  await db.$disconnect();
  // The validated identifier belongs exclusively to this test, never the site's database.
  await admin.$executeRawUnsafe(`IF DB_ID('${database}') IS NOT NULL BEGIN ALTER DATABASE [${database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${database}]; END`);
  await admin.$disconnect();
}
}

main().catch(error => { console.error(error); process.exitCode = 1; });
