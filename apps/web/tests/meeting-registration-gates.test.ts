import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publicMeetingRegistrationEnabled } from '../src/lib/meeting-registration-policy';
import { PRIVACY_APPROVALS } from '../src/server/meeting-workspace-policy';

test('activated registration still requires delivery readiness, trusted origin and explicit consent before SQL', async t => {
  const saved = { ...process.env }, state = globalThis as typeof globalThis & { prisma?: unknown }, previous = state.prisma;
  t.after(() => { for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]; Object.assign(process.env, saved); if (previous === undefined) delete state.prisma; else state.prisma = previous; });
  Object.assign(process.env, { NODE_ENV: 'test', DATABASE_URL: 'sqlserver://127.0.0.1:1;database=synthetic;user=fake;password=fake', AUTH_SECRET: 'synthetic-registration-secret-at-least-32-characters', AZURE_STORAGE_ACCOUNT: 'synthetic', MEETING_DELIVERY_ENABLED: 'false' });
  const fake = { $transaction() { throw new Error('SQL writes forbidden'); }, introductoryMeeting: { async findMany() { return []; } } };
  state.prisma = fake;
  const writes = t.mock.method(fake, '$transaction');
  const network = t.mock.method(globalThis, 'fetch', () => { throw new Error('Network forbidden'); });
  const { GET } = await import('../src/app/api/meetings/route');
  const { POST } = await import('../src/app/api/meetings/register/route');
  assert.equal(publicMeetingRegistrationEnabled(), true);
  assert.deepEqual(await (await GET()).json(), { meetings: [] });
  const blocked = new Request('http://localhost/api/meetings/register', { method: 'POST' });
  Object.defineProperty(blocked, 'body', { get() { throw new Error('Unready request body must not be read'); } });
  assert.equal((await POST(blocked)).status, 503);
  Object.assign(process.env, { NODE_ENV: 'production', SITE_URL: 'https://www.learntm.ge', MEETING_WORKER_ENABLED: 'true', MEETING_DELIVERY_ENABLED: 'true', ...Object.fromEntries(PRIVACY_APPROVALS.map(key => [key, 'true'])) });
  const payload = { meetingId: '11111111-1111-4111-8111-111111111111', firstName: 'Synthetic', lastName: 'Person', email: 'unit@example.invalid', phone: '+995511111111' };
  for (const consent of [{}, { workspaceTransferConsent: 'no', workspaceConsentVersion: 'workspace-transfer-2026-12-06-v1' }]) {
    const response = await POST(new Request('http://127.0.0.1:8080/api/meetings/register', { method: 'POST', headers: { origin: 'https://www.learntm.ge', 'content-type': 'application/json' }, body: JSON.stringify({ ...payload, ...consent }) }));
    assert.equal(response.status, 400);
  }
  assert.equal((await POST(new Request('https://www.learntm.ge/api/meetings/register', { method: 'POST', headers: { origin: 'https://untrusted.invalid' } }))).status, 403);
  assert.equal((await POST(new Request('http://127.0.0.1:8080/api/meetings/register', { method: 'POST', headers: { origin: 'http://127.0.0.1:8080', 'x-forwarded-host': 'www.learntm.ge' } }))).status, 403);
  assert.equal(writes.mock.calls.length, 0); assert.equal(network.mock.calls.length, 0);
});
