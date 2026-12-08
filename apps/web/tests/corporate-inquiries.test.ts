import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PrismaClient } from '../src/generated/prisma/client';
import { storeCorporateInquiry } from '../src/server/services/corporate-inquiries';
import { corporateInquirySchema, corporateContactMethods } from '../src/lib/corporate-inquiry';
import { publicCorporateInquiryEnabled } from '../src/lib/corporate-registration-policy';
import { PRIVACY_POLICY_VERSION } from '../src/lib/privacy-policy-version';
import { PRIVACY_APPROVALS } from '../src/server/meeting-workspace-policy';

test('corporate receipt waits for transactional inquiry and both unique jobs; no request sends email', async t => {
  const input = { name: 'Synthetic Person', organization: 'Synthetic Org', email: 'unit@example.invalid', phone: '', contactMethod: corporateContactMethods[1], message: '', website: '', startedAt: Date.now() - 5000 };
  assert(corporateInquirySchema.safeParse(input).success);
  assert(!corporateInquirySchema.safeParse({ ...input, email: 'bad' }).success);
  assert(!corporateInquirySchema.safeParse({ ...input, contactMethod: 'ტელეფონით' }).success);
  assert(!corporateInquirySchema.safeParse({ ...input, name: ' ' }).success);
  const network = t.mock.method(globalThis, 'fetch', () => { throw new Error('Network forbidden'); });
  let finish!: () => void, confirmed = false, fail = false, jobs = 0;
  const tx = { $queryRaw: async () => [], corporateInquiry: { findFirst: async () => null, async upsert() {
    if (fail) throw new Error('Synthetic storage failure');
    await new Promise<void>(resolve => { finish = resolve; });
    return { id: '11111111-1111-4111-8111-111111111111', createdAt: new Date(), adminNotifiedAt: null, adminEmailId: null,
      privacyPolicyVersion: PRIVACY_POLICY_VERSION };
  } }, meetingDelivery: { async upsert() { jobs++; } } };
  const db = { $transaction: async (action: (value: typeof tx) => unknown) => action(tx) } as unknown as PrismaClient;
  const pending = storeCorporateInquiry(db, input, 'synthetic-secret').then(value => { confirmed = true; return value; });
  while (!finish) await new Promise(resolve => setImmediate(resolve));
  assert.equal(confirmed, false); assert.equal(jobs, 0); finish();
  assert.equal((await pending).id, '11111111-1111-4111-8111-111111111111'); assert.equal(jobs, 2);
  fail = true; await assert.rejects(storeCorporateInquiry(db, input, 'synthetic-secret'));
  assert.equal(jobs, 2); assert.equal(network.mock.calls.length, 0);
});

test('corporate collection preserves readiness, origin and field validation before SQL/network access', async t => {
  const saved = { ...process.env }, globalState = globalThis as typeof globalThis & { prisma?: unknown }, original = globalState.prisma;
  t.after(() => { for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]; Object.assign(process.env, saved); if (original === undefined) delete globalState.prisma; else globalState.prisma = original; });
  Object.assign(process.env, { NODE_ENV: 'production', SITE_URL: 'http://localhost', DATABASE_URL: 'sqlserver://127.0.0.1:1;database=synthetic;user=fake;password=fake', AUTH_SECRET: 'synthetic-corporate-secret-at-least-32-characters', AZURE_STORAGE_ACCOUNT: 'synthetic', CORPORATE_DELIVERY_ENABLED: 'false' });
  globalState.prisma = new Proxy({}, { get() { throw new Error('SQL forbidden'); } });
  t.mock.method(globalThis, 'fetch', () => { throw new Error('Network forbidden'); });
  const { POST } = await import('../src/app/api/corporate-inquiries/route'); assert.equal(publicCorporateInquiryEnabled(), true);
  for (const body of ['{}', '{bad', 'x'.repeat(21000)]) {
    const request = new Request('http://localhost/api/corporate-inquiries', { method: 'POST', headers: { origin: 'http://localhost' }, body });
    Object.defineProperty(request, 'body', { get() { throw new Error('Body must not be read'); } });
    const response = await POST(request); assert.equal(response.status, 503);
  }
  Object.assign(process.env, { NODE_ENV: 'production', SITE_URL: 'https://www.learntm.ge', MEETING_WORKER_ENABLED: 'true', CORPORATE_DELIVERY_ENABLED: 'true', ...Object.fromEntries(PRIVACY_APPROVALS.map(key => [key, 'true'])) });
  const input = { name: 'Synthetic Person', organization: 'Synthetic Org', email: 'unit@example.invalid', phone: '', contactMethod: corporateContactMethods[1], message: '', website: '', startedAt: Date.now() - 5000 };
  const response = await POST(new Request('http://127.0.0.1:8080/api/corporate-inquiries', { method: 'POST', headers: { origin: 'https://www.learntm.ge', 'content-type': 'application/json' }, body: JSON.stringify({ ...input, email: 'invalid' }) }));
  assert.equal(response.status, 400);
  assert.equal((await POST(new Request('https://www.learntm.ge/api/corporate-inquiries', { method: 'POST', headers: { origin: 'https://untrusted.invalid' } }))).status, 403);
  assert.equal((await POST(new Request('http://127.0.0.1:8080/api/corporate-inquiries', { method: 'POST', headers: { origin: 'http://127.0.0.1:8080', 'x-forwarded-host': 'www.learntm.ge' } }))).status, 403);
});
