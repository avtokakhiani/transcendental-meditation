import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, cpSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { listMeetings, MeetingUnavailable, registerForMeeting } from '../src/server/services/meetings';
import { prepareMeetingCalendar, eventIdForMeeting } from '../src/server/meeting-calendar';
import { deliverMeetingJob } from '../src/server/meeting-delivery';
import { WORKSPACE_ACCOUNT } from '../src/server/meeting-workspace-policy';
import { recordMeetingWorkerHealth, assertMeetingWorkerHealth } from '../src/server/meeting-worker-health';
import { acceptedConsent } from './workspace-consent-fixture';

// Only a fresh, validated local disposable SQL database; never Google or Azure.
async function main() {
  process.loadEnvFile('.env');
  const sourceUrl = process.env.DATABASE_URL!;
  assert.match(sourceUrl, /^sqlserver:\/\/(localhost|127\.0\.0\.1)(:|;)/i);
  const database = `tm_cancel_test_${randomUUID().replaceAll('-', '')}`;
  assert.match(database, /^tm_cancel_test_[a-f0-9]{32}$/);
  const url = sourceUrl.replace(/database=[^;]+/i, `database=${database}`);
  assert.notEqual(url, sourceUrl);
  const admin = createPrismaClient({ url: sourceUrl }), db = createPrismaClient({ url });
  const staging = mkdtempSync(path.join(tmpdir(), 'learntm-cancellation-'));
  assert(path.isAbsolute(staging) && path.dirname(staging) === path.resolve(tmpdir())
    && path.basename(staging).startsWith('learntm-cancellation-'), 'Cleanup must stay inside the generated temporary directory');
  const migration = '20261206000000_meeting_cancellation';
  try {
    await admin.$executeRawUnsafe(`CREATE DATABASE [${database}]`);
    console.log('Created disposable cancellation database.');
    cpSync('prisma', path.join(staging, 'prisma'), { recursive: true });
    rmSync(path.join(staging, 'prisma/migrations', migration), { recursive: true });
    rmSync(path.join(staging, 'prisma/migrations/20261206010000_meeting_worker_health'), { recursive: true });
    // Use the real Prisma deployment path for both the old chain and new migration.
    const config = path.join(staging, 'prisma.config.ts');
    writeFileSync(config, `export default { datasource: { url: process.env.DATABASE_URL }, schema: ${JSON.stringify(path.join(staging, 'prisma/schema.prisma'))}, migrations: { path: ${JSON.stringify(path.join(staging, 'prisma/migrations'))} } };`);
    const deploy = () => execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy', '--config', config],
      { env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe', windowsHide: true });
    deploy();
    console.log('Deployed the checkpoint chain and nullable consent columns.');
    const startsAt = new Date(Date.now() + 3 * 86400000);
    const teacherId = (await db.teacher.findFirstOrThrow({ where: { isActive: true } })).id;
    for (const status of ['draft', 'open', 'closed']) {
      await db.introductoryMeeting.create({ data: { startsAt, format: 'online', status } });
    }
    const meeting = await db.introductoryMeeting.create({ data: { teachers: { create: { teacherId } }, startsAt, endsAt: new Date(+startsAt + 3600000),
      format: 'online', status: 'open', calendarState: 'ready', meetUrl: 'https://meet.google.com/abc-defg-hij' } });
    const input = { ...acceptedConsent, meetingId: meeting.id, firstName: 'Synthetic', lastName: 'Cancellation', email: 'cancel@example.invalid', phone: '+995511111111' };
    const registrationId = await registerForMeeting(db, input);
    await assert.rejects(db.introductoryMeeting.update({ where: { id: meeting.id }, data: { status: 'cancelled' } }));
    const rows = () => db.introductoryMeeting.findMany({ orderBy: { id: 'asc' } });
    const before = await rows();
    const history = await db.$queryRawUnsafe<{ id: string; checksum: string }[]>('SELECT [id], [checksum] FROM [dbo].[_prisma_migrations] ORDER BY [id]');
    cpSync(path.join('prisma/migrations', migration), path.join(staging, 'prisma/migrations', migration), { recursive: true });
    deploy();
    console.log('Deployed cancellation correction.');
    assert.deepEqual(await rows(), before, 'Constraint migration must preserve existing rows.');
    const afterHistory = await db.$queryRawUnsafe<{ id: string; checksum: string }[]>('SELECT [id], [checksum] FROM [dbo].[_prisma_migrations] ORDER BY [id]');
    assert.equal(afterHistory.length, history.length + 1);
    for (const entry of history) assert.deepEqual(afterHistory.find(value => value.id === entry.id), entry);
    const checks = await db.$queryRawUnsafe<{ is_disabled: boolean; is_not_trusted: boolean }[]>("SELECT is_disabled, is_not_trusted FROM sys.check_constraints WHERE name = 'introductory_meetings_status_check'");
    assert.equal(checks.length, 1); assert.equal(checks[0]?.is_disabled, false); assert.equal(checks[0]?.is_not_trusted, false);
    const defaultRow = await db.introductoryMeeting.create({ data: { startsAt, format: 'online' } });
    assert.equal(defaultRow.status, 'draft');
    for (const data of [{ status: 'invalid' }, { format: 'invalid' }, { capacity: 0 }, { format: 'in_person', location: null }]) {
      await assert.rejects(db.introductoryMeeting.update({ where: { id: meeting.id }, data }));
    }
    await db.introductoryMeeting.update({ where: { id: meeting.id }, data: { status: 'cancelled', calendarEventId: eventIdForMeeting(meeting.id) } });
    assert(!(await listMeetings(db)).some(value => value.id === meeting.id));
    await assert.rejects(registerForMeeting(db, input), MeetingUnavailable);
    await assert.rejects(registerForMeeting(db, { ...input, email: 'new@example.invalid' }), MeetingUnavailable);
    let sends = 0;
    const jobs = await db.meetingDelivery.findMany({ where: { registrationId } });
    assert.equal(jobs.length, 2);
    const firstJob = jobs[0]; assert(firstJob);
    for (const job of jobs) {
      await deliverMeetingJob(db, { async request() { sends++; throw new Error('Must not send'); } }, job.id, { now: job.dueAt });
      assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: job.id } })).state, 'cancelled');
    }
    assert.equal(sends, 0);
    let deletes = 0, absent = false;
    const google = { async request(_url: string, method = 'GET', _body?: unknown, headers?: Record<string, string>) {
      if (method === 'DELETE') { assert.equal(headers?.['If-Match'], 'synthetic-etag'); deletes++; absent = true; return {}; }
      assert.equal(method, 'GET');
      return { id: eventIdForMeeting(meeting.id), etag: 'synthetic-etag', status: absent ? 'cancelled' : 'confirmed',
        organizer: { email: WORKSPACE_ACCOUNT }, extendedProperties: { private: { learntmMeeting: meeting.id } } };
    } };
    await prepareMeetingCalendar(db, google, meeting.id);
    await prepareMeetingCalendar(db, google, meeting.id);
    assert.equal(deletes, 1);
    const cancelled = await db.introductoryMeeting.findUniqueOrThrow({ where: { id: meeting.id } });
    assert.equal(cancelled.calendarState, 'cancelled'); assert.equal(cancelled.meetUrl, null);
    assert.equal(await db.meetingRegistration.count({ where: { id: registrationId } }), 1);
    // A failed replacement must roll back the DROP too; this is never run on working data.
    const fix = readFileSync(path.join('prisma/migrations', migration, 'migration.sql'), 'utf8');
    await assert.rejects(db.$executeRawUnsafe(fix.replace("'closed', 'cancelled'", "'closed'")));
    await db.introductoryMeeting.update({ where: { id: meeting.id }, data: { status: 'cancelled' } });
    console.log('PASS: old failure reproduced; forward Prisma migration; rows/history/default/other constraints preserved; trusted CHECK; cancellation hides availability, denies registration, suppresses both jobs, reconciles Calendar idempotently with mock only; failed DDL rollback.');
    cpSync('prisma/migrations/20261206010000_meeting_worker_health', path.join(staging, 'prisma/migrations/20261206010000_meeting_worker_health'), { recursive: true });
    deploy();
    const settings = { MEETING_WORKER_ENABLED: 'true', MEETING_DELIVERY_ENABLED: 'true', CORPORATE_DELIVERY_ENABLED: 'false' };
    await assertMeetingWorkerHealth(db, { MEETING_WORKER_ENABLED: 'false' });
    await assert.rejects(assertMeetingWorkerHealth(db, settings), 'Missing heartbeat must fail closed.');
    await recordMeetingWorkerHealth(db, true);
    await assertMeetingWorkerHealth(db, settings);
    await recordMeetingWorkerHealth(db, false);
    await assert.rejects(assertMeetingWorkerHealth(db, settings));
    await recordMeetingWorkerHealth(db, true);
    await db.$executeRawUnsafe('UPDATE [dbo].[meeting_worker_health] SET [completedAt] = DATEADD(minute, -6, SYSUTCDATETIME())');
    await assert.rejects(assertMeetingWorkerHealth(db, settings));
    await recordMeetingWorkerHealth(db, true);
    await db.meetingDelivery.update({ where: { id: firstJob.id }, data: { state: 'uncertain' } });
    await assert.rejects(assertMeetingWorkerHealth(db, settings));
    await db.meetingDelivery.update({ where: { id: firstJob.id }, data: { state: 'pending', dueAt: new Date(Date.now() - 11 * 60000) } });
    await assert.rejects(assertMeetingWorkerHealth(db, settings));
    await assertMeetingWorkerHealth(db, { ...settings, MEETING_DELIVERY_ENABLED: 'false' });
    await assert.rejects(db.$executeRawUnsafe('INSERT INTO [dbo].[meeting_worker_health] ([id], [completedAt], [healthy]) VALUES (2, SYSUTCDATETIME(), 1)'));
    assert.equal((await db.$queryRawUnsafe<unknown[]>('SELECT * FROM [dbo].[meeting_worker_health]')).length, 1);
    console.log('PASS: feature monitoring migration; disabled no-op; missing/unhealthy/stale heartbeat and uncertain/overdue queue detection; independent scope gate; bounded singleton. No provider calls.');
  } finally {
    await db.$disconnect();
    await admin.$executeRawUnsafe(`IF DB_ID('${database}') IS NOT NULL BEGIN ALTER DATABASE [${database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${database}]; END`);
    await admin.$disconnect();
    rmSync(staging, { recursive: true, force: true });
  }
}
main().catch(() => { console.error('Cancellation qualification failed; inspect locally without logging credentials.'); process.exitCode = 1; });
