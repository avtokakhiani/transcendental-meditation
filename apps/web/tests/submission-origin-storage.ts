import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { submissionOriginAllowed } from '../src/lib/submission-origin';
import { corporateContactMethods } from '../src/lib/corporate-inquiry';
import { PRIVACY_POLICY_VERSION } from '../src/lib/privacy-policy-version';
import { PRIVACY_APPROVALS } from '../src/server/meeting-workspace-policy';

async function main() {
  process.loadEnvFile('.env');
  const url = process.env.DATABASE_URL!;
  // This test uses existing local tables only, with uniquely scoped fixtures.
  assert.match(url, /^sqlserver:\/\/(localhost|127\.0\.0\.1):(1434|15434);/);
  assert(!process.env.WEBSITE_INSTANCE_ID && !process.env.VERCEL && !process.env.CI);
  const db = createPrismaClient({ url });
  const verifier = createPrismaClient({ url });
  const state = globalThis as typeof globalThis & { prisma?: typeof db };
  const previousDb = state.prisma;
  const previousFetch = globalThis.fetch;
  const previousEnv = { ...process.env };
  const meetingId = randomUUID();
  const emails = ['www', 'apex', 'development', 'rejected'].map(label => `${label}-${meetingId}@example.invalid`);
  let networkCalls = 0;
  try {
    globalThis.fetch = async () => { networkCalls++; throw new Error('External HTTP forbidden'); };
    state.prisma = db;
    Object.assign(process.env, { NODE_ENV: 'production', SITE_URL: 'https://www.learntm.ge',
      MEETING_WORKER_ENABLED: 'false', MEETING_DELIVERY_ENABLED: 'false', CORPORATE_DELIVERY_ENABLED: 'false',
      ...Object.fromEntries(PRIVACY_APPROVALS.map(key => [key, 'true'])) });
    const { POST: register } = await import('../src/app/api/meetings/register/route');
    const { POST: inquire } = await import('../src/app/api/corporate-inquiries/route');
    const base = 'http://localhost:31997';
    const request = (route: string, origin: string | null, body: unknown) => new Request(base + route, {
      method: 'POST', headers: { 'content-type': 'application/json', ...(origin === null ? {} : { origin }),
        'x-forwarded-host': 'www.learntm.ge', 'x-forwarded-proto': 'https' }, body: JSON.stringify(body),
    });
    // Exact matching also rejects alternate schemes, ports, paths and suffixes.
    for (const origin of [null, 'null', 'https://unapproved.invalid', 'http://learntm.ge',
      'https://learntm.ge:443', 'https://learntm.ge/', 'https://learntm.ge.evil.invalid', base]) {
      assert.equal(submissionOriginAllowed(request('/api/meetings/register', origin, {})), false);
    }
    const teacher = await db.teacher.findFirstOrThrow({ where: { isActive: true } });
    await db.introductoryMeeting.create({ data: { id: meetingId, format: 'online', status: 'open', teachers: { create: { teacherId: teacher.id } },
      startsAt: new Date(Date.now() + 3 * 86400000), endsAt: new Date(Date.now() + 3 * 86400000 + 3600000),
      calendarState: 'ready', meetUrl: 'https://meet.google.com/abc-defg-hij', capacity: 10 } });
    const cases = [
      { mode: 'production', origin: 'https://www.learntm.ge', email: emails[0]! },
      { mode: 'production', origin: 'https://learntm.ge', email: emails[1]! },
      { mode: 'development', origin: base, email: emails[2]! },
    ];
    const counts = async () => ({
      registrations: await verifier.meetingRegistration.count({ where: { meetingId } }),
      inquiries: await verifier.corporateInquiry.count({ where: { email: { in: emails } } }),
      jobs: await verifier.meetingDelivery.count({ where: { OR: [
        { registration: { meetingId } }, { corporateInquiry: { email: { in: emails } } },
      ] } }),
    });
    for (const [index, item] of cases.entries()) {
      Object.assign(process.env, { NODE_ENV: item.mode });
      const registration = { meetingId, firstName: 'Synthetic', lastName: 'Origin Test',
        email: item.email, phone: '+995511111111', website: '' };
      const inquiry = { name: 'Synthetic Origin Test', organization: 'Local fixture', email: item.email,
        phone: '', contactMethod: corporateContactMethods[0], message: 'Local verification only',
        website: '', startedAt: Date.now() - 5000 };
      for (const [route, handler, payload] of [
        ['/api/meetings/register', register, registration], ['/api/corporate-inquiries', inquire, inquiry],
      ] as const) {
        const before = await counts();
        assert.equal((await handler(request(route, 'https://unapproved.invalid', payload))).status, 403);
        assert.deepEqual(await counts(), before, 'Rejected origin must not save or enqueue');
        assert.equal((await handler(request(route, item.origin, {}))).status, 400, 'Field validation remains active');
        const response = await handler(request(route, item.origin, payload));
        assert.equal(response.status, 200, await response.text());
        // A committed identical retry must preserve the record and queue counts.
        const after = await counts();
        assert.equal((await handler(request(route, item.origin, payload))).status, 200);
        assert.deepEqual(await counts(), after);
      }
      assert.deepEqual(await counts(), { registrations: index + 1, inquiries: index + 1, jobs: (index + 1) * 4 });
      console.log(`PASS ${item.mode} ${item.origin}: both APIs persist, enqueue, deduplicate; foreign origin 403; invalid fields 400`);
    }
    const registrations = await verifier.meetingRegistration.findMany({ where: { meetingId }, include: { deliveries: true } });
    const inquiries = await verifier.corporateInquiry.findMany({ where: { email: { in: emails } }, include: { deliveries: true } });
    for (const record of [...registrations, ...inquiries]) {
      assert.equal(record.privacyPolicyVersion, PRIVACY_POLICY_VERSION);
      assert.equal(record.workspaceConsentAt, null);
      assert.equal(record.workspaceConsentVersion, null);
      assert.equal(record.workspaceConsentWithdrawnAt, null);
      assert.equal(record.deliveries.length, 2);
      assert(record.deliveries.every(job => job.state === 'pending' && job.attempts === 0 && job.providerId === null));
    }
    for (const record of registrations) assert.deepEqual(record.deliveries.map(job => job.kind).sort(), ['confirmation', 'reminder']);
    for (const record of inquiries) assert.deepEqual(record.deliveries.map(job => job.kind).sort(), ['administrator', 'confirmation']);
    assert.equal(networkCalls, 0);
    console.log('PASS: six committed submissions, twelve pending email jobs, unchanged policy metadata; zero HTTP/provider calls');
  } finally {
    // Only this run's fixtures are removed; no schema changes or seeds.
    await db.$transaction(async tx => {
      await tx.meetingDelivery.deleteMany({ where: { OR: [
        { registration: { meetingId } }, { corporateInquiry: { email: { in: emails } } },
      ] } });
      await tx.meetingRegistration.deleteMany({ where: { meetingId } });
      await tx.corporateInquiry.deleteMany({ where: { email: { in: emails } } });
      await tx.introductoryMeetingTeacher.deleteMany({ where: { meetingId } });
      await tx.introductoryMeeting.deleteMany({ where: { id: meetingId } });
    });
    await db.$disconnect();
    await verifier.$disconnect();
    globalThis.fetch = previousFetch;
    if (previousDb === undefined) delete state.prisma; else state.prisma = previousDb;
    for (const key of Object.keys(process.env)) if (!(key in previousEnv)) delete process.env[key];
    Object.assign(process.env, previousEnv);
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
