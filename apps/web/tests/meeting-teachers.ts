import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { sqlConfig } from '../src/server/sql-config.mjs';
import { saveTeacherData } from '../src/server/services/teachers';
import { saveMeetingData } from '../src/server/services/meeting-administration';
import { listMeetings, registerForMeeting, MeetingUnavailable } from '../src/server/services/meetings';
import { deliverMeetingJob, renderMeetingEmail } from '../src/server/meeting-delivery';
import { defaultTeacherIds, teacherNames } from '../src/lib/meeting-teachers';
import { PRIVACY_POLICY_VERSION } from '../src/lib/privacy-policy-version';

const migration = '20261209000000_meeting_teachers';
const sql = createRequire(import.meta.url)('mssql');
const localTime = (date: Date) => new Date(date.getTime() + 14400000).toISOString().slice(0, 16);
const form = (values: Record<string, string | string[]>) => {
  const result = new FormData();
  for (const [key, value] of Object.entries(values)) for (const item of typeof value === 'string' ? [value] : value) result.append(key, item);
  return result;
};

async function main() {
  process.loadEnvFile('.env');
  const source = process.env.DATABASE_URL!;
  assert.match(source, /^sqlserver:\/\/(localhost|127\.0\.0\.1):(1434|15434);/);
  assert(!process.env.WEBSITE_INSTANCE_ID && !process.env.VERCEL && !process.env.CI);
  const database = `tm_teachers_test_${randomUUID().replaceAll('-', '')}`;
  const url = source.replace(/database=[^;]+/i, `database=${database}`);
  const admin = createPrismaClient({ url: source });
  const db = createPrismaClient({ url });
  const previousFetch = globalThis.fetch;
  const temp = await mkdtemp(path.join(tmpdir(), 'learntm-teachers-migrations-'));
  let created = false;
  let network = 0;
  const deploy = () => execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy', '--schema', path.join(temp, 'schema.prisma')], {
    env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe', windowsHide: true,
  });
  try {
    globalThis.fetch = async () => { network++; throw new Error('Real HTTP/provider requests forbidden'); };
    await admin.$executeRawUnsafe(`CREATE DATABASE [${database}]`);
    created = true;
    await cp('prisma/schema.prisma', path.join(temp, 'schema.prisma'));
    await mkdir(path.join(temp, 'migrations'));
    for (const entry of await readdir('prisma/migrations')) if (entry !== migration) {
      await cp(path.join('prisma/migrations', entry), path.join(temp, 'migrations', entry), { recursive: true });
    }
    deploy();
    const startsAt = new Date(Math.floor(Date.now() / 60000) * 60000 + 4 * 86400000);
    const base = { startsAt, endsAt: new Date(startsAt.getTime() + 3600000), format: 'online', calendarState: 'ready',
      meetUrl: 'https://meet.google.com/abc-defg-hij', calendarEventId: 'preserved-calendar-event' };
    const open = await db.introductoryMeeting.create({ data: { ...base, status: 'open' } });
    const closed = await db.introductoryMeeting.create({ data: { ...base, status: 'closed' } });
    const draft = await db.introductoryMeeting.create({ data: { ...base, status: 'draft' } });
    const cancelled = await db.introductoryMeeting.create({ data: { ...base, status: 'cancelled' } });
    const historical = await db.introductoryMeeting.create({ data: { ...base, status: 'closed', startsAt: new Date(0), endsAt: new Date(3600000) } });
    const oldRegistration = await db.meetingRegistration.create({ data: { meetingId: open.id, firstName: 'Historical', lastName: 'Fixture',
      email: 'historical@example.invalid', phone: '+995511111111', privacyPolicyVersion: PRIVACY_POLICY_VERSION, retentionExpiresAt: startsAt } });
    await db.meetingDelivery.create({ data: { scope: 'registration', targetId: oldRegistration.id, registrationId: oldRegistration.id,
      kind: 'confirmation', dueAt: new Date(), state: 'sent', attempts: 1, providerId: 'preserved-provider-receipt', sentAt: new Date() } });
    const snapshot = async () => ({
      meetings: await db.introductoryMeeting.findMany({ orderBy: { id: 'asc' } }),
      registrations: await db.meetingRegistration.findMany(), deliveries: await db.meetingDelivery.findMany(),
    });
    const before = await snapshot();
    await cp(path.join('prisma/migrations', migration), path.join(temp, 'migrations', migration), { recursive: true });
    deploy();
    assert.deepEqual(await snapshot(), before);
    const avtandil = await db.teacher.findFirstOrThrow();
    assert.equal(avtandil.fullName, 'ავთანდილ კახიანი'); assert(avtandil.isActive);
    assert.deepEqual(defaultTeacherIds([avtandil]), [avtandil.id]);
    for (const meeting of [open, closed]) assert.equal(await db.introductoryMeetingTeacher.count({ where: { meetingId: meeting.id, teacherId: avtandil.id } }), 1);
    for (const meeting of [draft, cancelled, historical]) assert.equal(await db.introductoryMeetingTeacher.count({ where: { meetingId: meeting.id } }), 0);
    assert.deepEqual((await listMeetings(db)).map(item => item.id).sort(), [open.id, closed.id].sort());
    console.log('PASS migration: upcoming open/closed backfilled; history, registrations, queue receipts, Calendar IDs and Meet URLs unchanged');

    assert((await saveTeacherData(db, form({ fullName: 'Synthetic Future Teacher', isActive: 'on' }))).success);
    const second = await db.teacher.findFirstOrThrow({ where: { fullName: 'Synthetic Future Teacher' } });
    assert.deepEqual(defaultTeacherIds([avtandil, second]), []);
    assert((await saveTeacherData(db, form({ id: second.id, fullName: 'Synthetic Teacher Updated' }))).success);
    assert.equal((await db.teacher.findUniqueOrThrow({ where: { id: second.id } })).isActive, false);
    assert((await saveTeacherData(db, form({ id: second.id, fullName: 'Synthetic Teacher Updated', isActive: 'on' }))).success);
    assert((await saveTeacherData(db, form({ fullName: 'Inactive Teacher' }))).success);
    const inactive = await db.teacher.findFirstOrThrow({ where: { fullName: 'Inactive Teacher' } });
    const meetingForm = (teacherIds: string[], status = 'open', id = draft.id) => form({ id, startsAt: localTime(startsAt),
      endsAt: localTime(base.endsAt), registrationClosesAt: '', format: 'online', location: '', mapsUrl: '',
      joiningInstructions: '', status, capacity: '', teacherIds });
    for (const status of ['open', 'closed']) {
      assert((await saveMeetingData(db, meetingForm([], status))).error);
      assert((await saveMeetingData(db, meetingForm([], status, ''))).error);
      assert((await saveMeetingData(db, meetingForm([inactive.id], status))).error);
      assert((await saveMeetingData(db, meetingForm([randomUUID()], status))).error);
    }
    assert((await saveMeetingData(db, meetingForm([], 'draft'))).success);
    assert((await saveMeetingData(db, meetingForm([avtandil.id, second.id], 'open', ''))).success);
    const createdMeeting = await db.introductoryMeeting.findFirstOrThrow({
      where: { id: { notIn: [open.id, closed.id, draft.id, cancelled.id, historical.id] } }, include: { teachers: true },
    });
    assert.equal(createdMeeting.teachers.length, 2);
    assert.equal(createdMeeting.calendarState, 'pending');
    assert((await saveMeetingData(db, meetingForm([avtandil.id, second.id, second.id]))).success);
    let saved = await db.introductoryMeeting.findUniqueOrThrow({ where: { id: draft.id }, include: { teachers: { include: { teacher: true } } } });
    assert.equal(saved.teachers.length, 2);
    assert.equal(saved.calendarState, 'ready'); assert.equal(saved.calendarEventId, base.calendarEventId); assert.equal(saved.meetUrl, base.meetUrl);
    const published = (await listMeetings(db)).find(item => item.id === draft.id)!;
    assert.deepEqual(published.teachers, teacherNames(saved.teachers));
    const input = { meetingId: draft.id, firstName: 'Synthetic', lastName: 'Participant', email: 'new@example.invalid', phone: '+995511111111' };
    const registrationId = await registerForMeeting(db, input);
    assert((await saveMeetingData(db, meetingForm([avtandil.id]))).error, 'Registered teacher assignment change blocked');
    const scheduleChange = meetingForm([avtandil.id, second.id]); scheduleChange.set('endsAt', localTime(new Date(base.endsAt.getTime() + 60000)));
    assert((await saveMeetingData(db, scheduleChange)).error);
    assert((await saveTeacherData(db, form({ id: second.id, fullName: 'Synthetic Teacher Updated' }))).error, 'Assigned upcoming teacher cannot be deactivated');
    assert((await saveTeacherData(db, form({ id: second.id, fullName: 'Changed after registration', isActive: 'on' }))).error);
    assert.equal(await db.meetingDelivery.count({ where: { registrationId } }), 2);
    console.log('PASS administration: create/edit/activate/deactivate, defaults, explicit multi-selection, validation, deduplication, registered-edit protections and unchanged Calendar state');

    for (const format of ['online', 'in_person']) for (const kind of ['confirmation', 'reminder']) for (const assignments of [saved.teachers.slice(0, 1), saved.teachers]) {
      const email = renderMeetingEmail({ ...saved, format, location: 'Synthetic Address', teachers: assignments }, 'Synthetic', kind);
      const label = assignments.length === 1 ? 'მასწავლებელი' : 'მასწავლებლები';
      for (const name of teacherNames(assignments)) { assert(email.text.includes(name)); assert(email.html!.includes(name)); }
      assert(email.text.includes(label + ':')); assert(email.html!.includes(label + ':'));
      assert(email.text.includes('ავთანდილ კახიანი')); // Existing signature.
    }
    const injection = renderMeetingEmail({ ...saved, teachers: [{ teacher: { fullName: '<script>Teacher</script>' } }] }, 'Synthetic', 'confirmation');
    assert(!injection.html!.includes('<script>')); assert(injection.html!.includes('&lt;script&gt;'));
    assert.throws(() => renderMeetingEmail({ ...saved, teachers: [] }, 'Synthetic', 'confirmation'));
    const googleCalls: string[] = [];
    const google = { async request(endpoint: string) { assert.equal(endpoint, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send'); googleCalls.push(endpoint); return { id: 'mock-receipt' }; } };
    const confirmation = await db.meetingDelivery.findFirstOrThrow({ where: { registrationId, kind: 'confirmation' } });
    await deliverMeetingJob(db, google, confirmation.id);
    assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: confirmation.id } })).state, 'sent');
    const reminder = await db.meetingDelivery.findFirstOrThrow({ where: { registrationId, kind: 'reminder' } });
    await deliverMeetingJob(db, google, reminder.id, { now: new Date(startsAt.getTime() - 86400000) });
    assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: reminder.id } })).state, 'sent');
    assert.equal(googleCalls.length, 2); assert.equal(network, 0);
    saved = await db.introductoryMeeting.findUniqueOrThrow({ where: { id: draft.id }, include: { teachers: { include: { teacher: true } } } });
    assert.equal(saved.calendarEventId, base.calendarEventId); assert.equal(saved.meetUrl, base.meetUrl);
    await db.introductoryMeeting.update({ where: { id: cancelled.id }, data: { status: 'open' } });
    assert(!(await listMeetings(db)).some(item => item.id === cancelled.id));
    await assert.rejects(registerForMeeting(db, { ...input, meetingId: cancelled.id }), MeetingUnavailable);
    console.log('PASS all four email variants: one/multiple names, Georgian labels, escaped HTML, unchanged signatures; confirmations/reminders delivered only to mock Gmail; unassigned registrations blocked');

    // Exercise the exact narrow GRANT statements in an isolated local role.
    const pool = await new sql.ConnectionPool(sqlConfig(url)).connect();
    try {
      await pool.request().batch("CREATE ROLE learntm_runtime_role; CREATE USER teacher_test_runtime WITHOUT LOGIN; ALTER ROLE learntm_runtime_role ADD MEMBER teacher_test_runtime;");
      const grants = (await readFile('../../scripts/release/teacher-runtime-grants.sql', 'utf8')).split('\n').filter(line => line.startsWith('GRANT ')).join('\n');
      await pool.request().batch(grants);
      const permissions = await pool.request().query("EXECUTE AS USER='teacher_test_runtime'; SELECT HAS_PERMS_BY_NAME('dbo.teachers','OBJECT','SELECT') s,HAS_PERMS_BY_NAME('dbo.teachers','OBJECT','INSERT') i,HAS_PERMS_BY_NAME('dbo.teachers','OBJECT','UPDATE') u,HAS_PERMS_BY_NAME('dbo.teachers','OBJECT','DELETE') d,HAS_PERMS_BY_NAME('dbo.introductory_meeting_teachers','OBJECT','SELECT') js,HAS_PERMS_BY_NAME('dbo.introductory_meeting_teachers','OBJECT','INSERT') ji,HAS_PERMS_BY_NAME('dbo.introductory_meeting_teachers','OBJECT','DELETE') jd,HAS_PERMS_BY_NAME('dbo.introductory_meeting_teachers','OBJECT','UPDATE') ju,HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE TABLE') ddl; REVERT;");
      assert.deepEqual(permissions.recordset[0], { s: 1, i: 1, u: 1, d: 0, js: 1, ji: 1, jd: 1, ju: 0, ddl: 0 });
    } finally { await pool.close(); }
    console.log('PASS narrow runtime grants: directory SELECT/INSERT/UPDATE; assignment SELECT/INSERT/DELETE; no teacher DELETE, assignment UPDATE or DDL');
  } finally {
    globalThis.fetch = previousFetch;
    await db.$disconnect();
    assert.match(database, /^tm_teachers_test_[a-f0-9]{32}$/);
    if (created) await admin.$executeRawUnsafe(`ALTER DATABASE [${database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${database}];`);
    await admin.$disconnect();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
