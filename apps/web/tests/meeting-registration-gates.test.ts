import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publicMeetingRegistrationEnabled } from '../src/lib/meeting-registration-policy';
import { PRIVACY_APPROVALS } from '../src/server/meeting-workspace-policy';
import { registrationSubmissionSchema } from '../src/lib/meetings';
import { corporateSubmissionSchema, corporateContactMethods } from '../src/lib/corporate-inquiry';
import { hasWorkspaceConsent, WORKSPACE_CONSENT_VERSION } from '../src/lib/workspace-consent';

test('checkbox-free payloads never become consent evidence; historical withdrawals still apply', () => {
  const details = { email: 'unit@example.invalid', phone: '+995511111111', website: '' };
  const forged = { workspaceTransferConsent: 'yes', workspaceConsentVersion: WORKSPACE_CONSENT_VERSION };
  const meeting = registrationSubmissionSchema.parse({ ...details, ...forged, meetingId: '11111111-1111-4111-8111-111111111111', firstName: 'Synthetic', lastName: 'Person' });
  const corporate = corporateSubmissionSchema.parse({ ...details, ...forged, name: 'Synthetic', organization: 'Synthetic', contactMethod: corporateContactMethods[0], message: '', startedAt: Date.now() });
  for (const payload of [meeting, corporate]) {
    assert(!('workspaceTransferConsent' in payload));
    assert(!('workspaceConsentVersion' in payload));
  }
  const historical = { workspaceConsentAt: new Date(), workspaceConsentVersion: WORKSPACE_CONSENT_VERSION };
  assert(hasWorkspaceConsent(historical));
  assert(!hasWorkspaceConsent({ ...historical, workspaceConsentWithdrawnAt: new Date() }));
  assert(!hasWorkspaceConsent({}));
});

test('registration preserves readiness, origin and field validation before SQL or network', async t => {
  const saved = { ...process.env }, state = globalThis as typeof globalThis & { prisma?: unknown }, previous = state.prisma;
  t.after(() => { for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]; Object.assign(process.env, saved); if (previous === undefined) delete state.prisma; else state.prisma = previous; });
  Object.assign(process.env, { NODE_ENV: 'production', SITE_URL: 'http://localhost', DATABASE_URL: 'sqlserver://127.0.0.1:1;database=synthetic;user=fake;password=fake', AUTH_SECRET: 'synthetic-registration-secret-at-least-32-characters', AZURE_STORAGE_ACCOUNT: 'synthetic', MEETING_DELIVERY_ENABLED: 'false' });
  const fake = { $transaction() { throw new Error('SQL writes forbidden'); }, introductoryMeeting: { async findMany() { return []; } } };
  state.prisma = fake;
  const writes = t.mock.method(fake, '$transaction');
  const network = t.mock.method(globalThis, 'fetch', () => { throw new Error('Network forbidden'); });
  const { GET } = await import('../src/app/api/meetings/route');
  const { POST } = await import('../src/app/api/meetings/register/route');
  assert.equal(publicMeetingRegistrationEnabled(), true);
  assert.deepEqual(await (await GET()).json(), { meetings: [] });
  const blocked = new Request('http://localhost/api/meetings/register', { method: 'POST', headers: { origin: 'https://www.learntm.ge' } });
  Object.defineProperty(blocked, 'body', { get() { throw new Error('Unready request body must not be read'); } });
  assert.equal((await POST(blocked)).status, 503);
  Object.assign(process.env, { NODE_ENV: 'production', SITE_URL: 'https://www.learntm.ge', MEETING_WORKER_ENABLED: 'true', MEETING_DELIVERY_ENABLED: 'true', ...Object.fromEntries(PRIVACY_APPROVALS.map(key => [key, 'true'])) });
  const payload = { meetingId: '11111111-1111-4111-8111-111111111111', firstName: 'Synthetic', lastName: 'Person', email: 'invalid', phone: '+995511111111' };
  for (const consent of [{}, { workspaceTransferConsent: 'yes', workspaceConsentVersion: 'workspace-transfer-2026-12-06-v1' }, { workspaceTransferConsent: 'no', workspaceConsentVersion: 'workspace-transfer-2026-12-06-v1' }]) {
    const response = await POST(new Request('http://127.0.0.1:8080/api/meetings/register', { method: 'POST', headers: { origin: 'https://www.learntm.ge', 'content-type': 'application/json' }, body: JSON.stringify({ ...payload, ...consent }) }));
    assert.equal(response.status, 400);
  }
  assert.equal((await POST(new Request('https://www.learntm.ge/api/meetings/register', { method: 'POST', headers: { origin: 'https://untrusted.invalid' } }))).status, 403);
  assert.equal((await POST(new Request('http://127.0.0.1:8080/api/meetings/register', { method: 'POST', headers: { origin: 'http://127.0.0.1:8080', 'x-forwarded-host': 'www.learntm.ge' } }))).status, 403);
  assert.equal(writes.mock.calls.length, 0); assert.equal(network.mock.calls.length, 0);
});
