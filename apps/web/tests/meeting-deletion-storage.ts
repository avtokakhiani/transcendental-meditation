import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { deleteMeetingData } from '../src/server/services/meeting-administration';
import type { PrismaClient } from '../src/generated/prisma/client';

async function main() {
  process.loadEnvFile('.env');
  const source = process.env.DATABASE_URL!;assert.match(source, /^sqlserver:\/\/(localhost|127\.0\.0\.1):(1434|15434);/);
  assert(!process.env.WEBSITE_INSTANCE_ID && !process.env.VERCEL);
  const database = `tm_delete_test_${randomUUID().replaceAll('-', '')}`;
  const admin = createPrismaClient({ url: source }), db = createPrismaClient({ url: source.replace(/database=[^;]+/i, `database=${database}`) });
  let created = false;
  const form = (id: string) => { const data = new FormData();data.set('id', id);data.set('confirmed', 'yes');return data; };
  const base = { startsAt: new Date(Date.now() + 7 * 86400000), endsAt: new Date(Date.now() + 7 * 86400000 + 3600000), format: 'online', status: 'draft' };
  const snapshot = async () => JSON.stringify({ meetings: await db.introductoryMeeting.findMany({ orderBy: { id: 'asc' } }), assignments: await db.introductoryMeetingTeacher.findMany({ orderBy: { meetingId: 'asc' } }), registrations: await db.meetingRegistration.findMany({ orderBy: { id: 'asc' } }), jobs: await db.meetingDelivery.findMany({ orderBy: { id: 'asc' } }) });
  try {
    await admin.$executeRawUnsafe(`CREATE DATABASE [${database}]`);created = true;
    execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'], { env: { ...process.env, DATABASE_URL: source.replace(/database=[^;]+/i, `database=${database}`) }, stdio: 'pipe', windowsHide: true });
    const teacher = await db.teacher.findFirstOrThrow();
    const empty = await db.introductoryMeeting.create({ data: { ...base, teachers: { create: { teacherId: teacher.id } } } });
    assert((await deleteMeetingData(db, form(empty.id))).success);assert.equal(await db.introductoryMeeting.findUnique({ where: { id: empty.id } }), null);assert.equal(await db.teacher.count(), 1);assert.equal(await db.introductoryMeetingTeacher.count(), 0);
    assert((await deleteMeetingData(db, form(empty.id))).error);
    const past = { startsAt: new Date(Date.now() - 2 * 86400000), endsAt: new Date(Date.now() - 86400000) };
    for (const status of ['open', 'closed', 'cancelled']) {
      const eligible = await db.introductoryMeeting.create({ data: { ...base, ...past, status, teachers: { create: { teacherId: teacher.id } } } });
      assert((await deleteMeetingData(db, form(eligible.id))).success);
      assert.equal(await db.introductoryMeeting.findUnique({ where: { id: eligible.id } }), null);
      assert.equal(await db.introductoryMeetingTeacher.count({ where: { meetingId: eligible.id } }), 0);
      assert.equal(await db.teacher.count(), 1);
    }
    for (const guard of [{ calendarEventId: 'preserved-event' }, { meetUrl: 'https://meet.google.com/abc-defg-hij' }, { calendarState: 'ready' }, { calendarState: 'cancelled' }, { status: 'open' }, { status: 'closed' }, { status: 'cancelled' }]) {
      const meeting = await db.introductoryMeeting.create({ data: { ...base, ...guard } });const before = await snapshot();assert((await deleteMeetingData(db, form(meeting.id))).error);assert.equal(await snapshot(), before);
    }
    for (const status of ['closed', 'cancelled']) for (const association of [{ calendarEventId: 'preserved-event' }, { meetUrl: 'https://meet.google.com/abc-defg-hij' }, { calendarState: 'ready' }, { calendarState: 'cancelled' }]) {
      const meeting = await db.introductoryMeeting.create({ data: { ...base, ...past, status, ...association } });
      const before = await snapshot();assert((await deleteMeetingData(db, form(meeting.id))).error);assert.equal(await snapshot(), before);
    }
    for (const status of ['draft', 'closed', 'cancelled']) for (const state of ['pending', 'sending', 'sent', 'blocked', 'uncertain', 'cancelled', 'none']) {
      const meeting = await db.introductoryMeeting.create({ data: { ...base, ...(status === 'draft' ? {} : past), status } });
      const registration = await db.meetingRegistration.create({ data: { meetingId: meeting.id, firstName: 'Synthetic', lastName: 'Delete guard', email: `${state}@example.invalid`, phone: '+995511000000' } });
      if (state !== 'none') await db.meetingDelivery.create({ data: { targetId: registration.id, registrationId: registration.id, scope: 'registration', kind: 'confirmation', state, dueAt: new Date() } });
      const before = await snapshot();assert((await deleteMeetingData(db, form(meeting.id))).error);assert.equal(await snapshot(), before);
    }
    const pending = await db.introductoryMeeting.create({ data: base });
    await assert.rejects(db.meetingDelivery.create({ data: { targetId: pending.id, kind: 'reminder', state: 'pending', dueAt: new Date() } }), 'Existing SQL constraints reject jobs without their registration/inquiry target');
    assert((await deleteMeetingData(db, form(pending.id))).success);
    const rollback = await db.introductoryMeeting.create({ data: { ...base, teachers: { create: { teacherId: teacher.id } } } });
    const failedDelete = { $transaction: (fn: (tx: unknown) => Promise<unknown>) => db.$transaction(tx => fn(new Proxy(tx, { get(target, prop) { if (prop === 'introductoryMeeting') return new Proxy(tx.introductoryMeeting, { get(model, method) { if (method === 'delete') return () => { throw new Error('Simulated permission failure'); };return Reflect.get(model, method); } });return Reflect.get(target, prop); } }))) } as unknown as PrismaClient;
    const rollbackBefore = await snapshot();assert((await deleteMeetingData(failedDelete, form(rollback.id))).error);assert.equal(await snapshot(), rollbackBefore);
    const race = await db.introductoryMeeting.create({ data: base });let locked!: () => void, release!: () => void;
    const acquired = new Promise<void>(r => locked = r), continueRegistration = new Promise<void>(r => release = r);
    const registration = db.$transaction(async tx => { await tx.$queryRaw`SELECT [id] FROM [dbo].[introductory_meetings] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${race.id}`;locked();await continueRegistration;await tx.meetingRegistration.create({ data: { meetingId: race.id, firstName: 'Concurrent', lastName: 'Registration', email: 'race@example.invalid', phone: '+995511000000' } }); });
    await acquired;const deletion = deleteMeetingData(db, form(race.id));release();await registration;assert((await deletion).error);assert.equal(await db.meetingRegistration.count({ where: { meetingId: race.id } }), 1);assert(await db.introductoryMeeting.findUnique({ where: { id: race.id } }));
    console.log('PASS isolated SQL deletion: eligible drafts/past/cancelled meetings; registration/history/queue/Calendar/Meet guards; rollback; concurrent registration protection; teacher records preserved. No provider calls.');
  } finally {
    await db.$disconnect();assert.match(database, /^tm_delete_test_[a-f0-9]{32}$/);
    if (created) await admin.$executeRawUnsafe(`ALTER DATABASE [${database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${database}];`);
    await admin.$disconnect();
  }
}
main().catch(error => { console.error(error);process.exitCode = 1; });
