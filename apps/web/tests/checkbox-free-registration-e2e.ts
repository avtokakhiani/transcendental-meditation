import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { chromium, type BrowserContext, type Page } from 'playwright';
import type { IntroductoryMeeting } from '../src/generated/prisma/client';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { PRIVACY_POLICY_VERSION } from '../src/lib/privacy-policy-version';
import { WORKSPACE_CONSENT_VERSION } from '../src/lib/workspace-consent';

/** Actual local UI -> actual route -> isolated SQL -> worker -> mocked Google.
 * Browser interception changes only the API database, never the site's data.
 */
async function main() {
  process.loadEnvFile('.env');
  const source = process.env.DATABASE_URL!;
  assert.match(source, /^sqlserver:\/\/(localhost|127\.0\.0\.1):(1434|15434);/);
  const database = `tm_checkbox_free_test_${randomUUID().replaceAll('-', '')}`;
  assert.match(database, /^tm_checkbox_free_test_[a-f0-9]{32}$/);
  const url = source.replace(/database=[^;]+/i, `database=${database}`);
  const admin = createPrismaClient({ url: source, log: [] });
  const db = createPrismaClient({ url, log: [] });
  const originalFetch = globalThis.fetch;
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
  try {
    await admin.$executeRawUnsafe(`CREATE DATABASE [${database}]`);
    execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'], {
      env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe',
    });
    Object.assign(process.env, { NODE_ENV: 'test', DATABASE_URL: url });
    // The real providers are never instantiated. Even accidental fetches fail.
    globalThis.fetch = async () => { throw new Error('Real HTTP requests forbidden in this test'); };
    (globalThis as typeof globalThis & { prisma?: typeof db }).prisma = db;
    const { POST: register } = await import('../src/app/api/meetings/register/route');
    const { POST: inquire } = await import('../src/app/api/corporate-inquiries/route');
    const { GET: list } = await import('../src/app/api/meetings/route');
    const { prepareMeetingCalendar } = await import('../src/server/meeting-calendar');
    const { runMeetingWorker } = await import('../src/server/meeting-worker');
    const { deliverMeetingJob, enqueueMeetingDelivery } = await import('../src/server/meeting-delivery');
    const { notifyMeetingRegistration } = await import('../src/server/meeting-notifications');
    const { notifyCorporateInquiry } = await import('../src/server/corporate-notifications');
    const { withdrawWorkspaceConsent } = await import('../src/server/services/privacy');
    const { hasWorkspaceRequest } = await import('../src/server/workspace-processing');
    const { WORKSPACE_ACCOUNT } = await import('../src/server/meeting-workspace-policy');
    const { GoogleRequestFailure } = await import('../src/server/google-workspace');
    const events = new Map<string, Record<string, unknown>>();
    const messages: string[] = [];
    let creates = 0;
    const teacherId = (await db.teacher.findFirstOrThrow({ where: { isActive: true } })).id;
    const google = { async request(endpoint: string, method = 'GET', body?: unknown): Promise<Record<string, unknown>> {
      if (endpoint.includes('/calendar/v3/')) {
        if (method === 'GET') {
          const event = events.get(endpoint.split('/').at(-1)!);
          if (!event) throw new GoogleRequestFailure(404, false);
          return event;
        }
        assert.equal(method, 'POST'); creates++;
        const event = body as Record<string, unknown>;
        assert(!('attendees' in event));
        assert(endpoint.includes('sendUpdates=none'));
        const saved = { ...event, etag: 'synthetic-etag', organizer: { email: WORKSPACE_ACCOUNT },
          ...(event.conferenceData ? { conferenceData: { conferenceSolution: { key: { type: 'hangoutsMeet' } },
            entryPoints: [{ entryPointType: 'video', uri: 'https://meet.google.com/abc-defg-hij' }] } } : {}),
        };
        events.set(String(event.id), saved); return saved;
      }
      assert.equal(endpoint, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
      assert.equal(method, 'POST');
      messages.push(Buffer.from((body as { raw: string }).raw, 'base64url').toString('utf8'));
      return { id: `synthetic${messages.length}` };
    } };
    const startsAt = new Date(Date.now() + 3 * 86400000);
    const meetings: IntroductoryMeeting[] = [];
    for (const format of ['online', 'in_person']) {
      const meeting = await db.introductoryMeeting.create({ data: { teachers: { create: { teacherId } }, startsAt, endsAt: new Date(startsAt.getTime() + 3600000),
        format, location: format === 'in_person' ? 'SYNTHETIC LOCAL LOCATION' : null, status: 'open', capacity: 10 } });
      await prepareMeetingCalendar(db, google, meeting.id);
      const ready = await db.introductoryMeeting.findUniqueOrThrow({ where: { id: meeting.id } });
      assert.equal(ready.calendarState, 'ready');
      assert.equal(Boolean(ready.meetUrl), format === 'online');
      meetings.push(ready);
    }
    assert.equal(creates, 2);
    const base = 'http://localhost:31997';
    browser = await chromium.launch({ channel: 'chrome' });
    await mkdir('private/registration-review', { recursive: true });
    const began = Date.now();
    let posts = 0;
    for (const width of [1440, 390]) {
      const context: BrowserContext = await browser.newContext({ viewport: { width, height: 1000 } });
      await context.route('**/*', async route => {
        const request = route.request(), endpoint = new URL(request.url());
        if (endpoint.origin !== base) return route.abort();
        let response: Response | undefined;
        if (endpoint.pathname === '/api/meetings') response = await list();
        if (request.method() === 'POST') {
          assert(['/api/meetings/register', '/api/corporate-inquiries'].includes(endpoint.pathname));
          posts++;
          const input = new Request(request.url(), { method: 'POST', headers: {
            origin: base, 'content-type': 'application/json',
          }, body: request.postData() });
          response = await (endpoint.pathname.endsWith('/register') ? register(input) : inquire(input));
        }
        if (response) return route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers), body: await response.text() });
        if (!['GET', 'HEAD'].includes(request.method())) return route.abort();
        return route.continue();
      });
      const page: Page = await context.newPage();
      for (const meeting of meetings) {
        await page.goto(base + '/introductory-meeting', { timeout: 180000 });
        const upcoming = await (await list()).json();
        const index = upcoming.meetings.findIndex((item: { id: string }) => item.id === meeting.id);
        await page.locator('main button[aria-expanded="false"]').nth(index).click();
        const form = page.locator('form[action="/api/meetings/register"]');
        assert.equal(await form.locator('input[type="checkbox"]').count(), 0);
        await form.locator('[name=firstName]').fill('Synthetic');
        await form.locator('[name=lastName]').fill('Participant');
        await form.locator('[name=email]').fill(`${meeting.format}-${width}@example.invalid`);
        await form.locator('[name=phone]').fill('+995511111111');
        const receipt = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/api/meetings/register'));
        await form.locator('button[type=submit]').click();
        const response = await receipt;
        assert.equal(response.status(), 200, await response.text());
        assert.equal((await response.json()).confirmation.format, meeting.format);
        await form.waitFor({ state: 'detached' });
        await page.screenshot({ path: `private/registration-review/success-${meeting.format}-${width}.png`, fullPage: true });
      }
      await page.goto(base + '/organizaciebitvis', { timeout: 180000 });
      const form = page.locator('form[action="/api/corporate-inquiries"]');
      await form.locator('[name=name]').fill('Synthetic Person');
      await form.locator('[name=organization]').fill(`Synthetic ${width}`);
      await form.locator('[name=email]').fill(`corporate-${width}@example.invalid`);
      await form.locator('[name=message]').fill('Synthetic local end-to-end test only');
      await page.waitForTimeout(2100); // Existing minimum form-completion interval.
      const receipt = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/api/corporate-inquiries'));
      await form.locator('button[type=submit]').click();
      const response = await receipt;
      assert.equal(response.status(), 200, await response.text());
      await form.waitFor({ state: 'detached' });
      await page.screenshot({ path: `private/registration-review/success-corporate-${width}.png`, fullPage: true });
      await context.close();
    }
    assert.equal(posts, 6);
    const registrations = await db.meetingRegistration.findMany();
    const inquiries = await db.corporateInquiry.findMany();
    assert.equal(registrations.length, 4); assert.equal(inquiries.length, 2);
    for (const record of [...registrations, ...inquiries]) {
      assert.equal(record.privacyPolicyVersion, PRIVACY_POLICY_VERSION);
      assert(record.createdAt.getTime() >= began && record.createdAt.getTime() <= Date.now());
      assert.equal(record.workspaceConsentAt, null); assert.equal(record.workspaceConsentVersion, null);
      assert.equal(record.workspaceConsentWithdrawnAt, null);
      assert(hasWorkspaceRequest(record));
    }
    assert.equal(await db.meetingDelivery.count(), 12);
    const first = registrations[0]!;
    const request = (endpoint: string, body: unknown) => new Request(base + endpoint, { method: 'POST',
      headers: { origin: base, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    // Retries neither consume another seat nor change submission/consent evidence.
    const retry = await register(request('/api/meetings/register', { ...first,
      workspaceTransferConsent: 'yes', workspaceConsentVersion: WORKSPACE_CONSENT_VERSION, privacyPolicyVersion: 'forged' }));
    assert.equal(retry.status, 200);
    assert.deepEqual(await db.meetingRegistration.findUniqueOrThrow({ where: { id: first.id } }), first);
    const inquiryRetry = await inquire(request('/api/corporate-inquiries', {
      ...inquiries[0], website: '', startedAt: Date.now() - 5000,
      privacyPolicyVersion: 'forged', workspaceTransferConsent: 'yes', workspaceConsentVersion: WORKSPACE_CONSENT_VERSION,
    }));
    assert.equal(inquiryRetry.status, 200);
    assert.deepEqual(await db.corporateInquiry.findUniqueOrThrow({ where: { id: inquiries[0]!.id } }), inquiries[0]);
    await notifyMeetingRegistration(first.id, db);
    await notifyCorporateInquiry(inquiries[0]!.id, db);
    assert.equal(await db.meetingDelivery.count(), 12);
    const settings: NodeJS.ProcessEnv = { NODE_ENV: 'test', MEETING_WORKER_ENABLED: 'true', MEETING_DELIVERY_ENABLED: 'true',
      CORPORATE_DELIVERY_ENABLED: 'true', PRIVACY_EMAIL_DELIVERY_ENABLED: 'true' };
    // Normal existing worker settings suffice: no additional transfer configuration.
    for (let pass = 0; pass < 2; pass++) await runMeetingWorker(db, google, { settings });
    assert.equal(messages.length, 8); // Four meeting confirmations + two inquiry pairs.
    assert.equal(await db.meetingDelivery.count({ where: { state: 'sent' } }), 8);
    assert.equal(messages.filter(message => message.split('\r\n').includes(`To: ${WORKSPACE_ACCOUNT}`)).length, 2);
    const due = new Date(startsAt.getTime() - 86400000);
    await runMeetingWorker(db, google, { settings, now: due });
    assert.equal(messages.length, 12); // All four reminders.
    for (const meeting of meetings) {
      const sent = messages.filter(message => message.includes(`To: ${meeting.format}-`));
      assert.equal(sent.length, 4);
      // Approved HTML/text templates include their existing Calendar/Meet/address links.
      const decoded = sent.flatMap(message => [...message.matchAll(/Content-Transfer-Encoding: base64\r\n\r\n([\s\S]*?)(?=\r\n--)/g)]
        .map(match => Buffer.from(match[1]!, 'base64').toString('utf8'))).join('\n');
      assert(decoded.includes('calendar.google.com'));
      assert(decoded.includes(meeting.format === 'online' ? 'meet.google.com' : 'maps'));
    }
    // A real historical consent row remains eligible without the new submission metadata.
    const legacy = await db.meetingRegistration.create({ data: { meetingId: meetings[0]!.id,
      firstName: 'Historical', lastName: 'Synthetic', email: 'historical@example.invalid', phone: '+995511111111',
      retentionExpiresAt: startsAt, workspaceConsentAt: new Date(), workspaceConsentVersion: WORKSPACE_CONSENT_VERSION } });
    assert.equal(legacy.privacyPolicyVersion, null); assert(hasWorkspaceRequest(legacy));
    await db.$transaction(tx => enqueueMeetingDelivery(tx, legacy, startsAt));
    const legacyJob = await db.meetingDelivery.findFirstOrThrow({ where: { registrationId: legacy.id, kind: 'confirmation' } });
    await deliverMeetingJob(db, google, legacyJob.id); assert.equal(messages.length, 13);
    await withdrawWorkspaceConsent(db, 'registration', legacy.id, { journal: async () => {} });
    const withdrawn = await db.meetingRegistration.findUniqueOrThrow({ where: { id: legacy.id } });
    assert.equal(withdrawn.workspaceConsentAt?.getTime(), legacy.workspaceConsentAt?.getTime());
    assert.equal(withdrawn.workspaceConsentVersion, legacy.workspaceConsentVersion);
    assert(!hasWorkspaceRequest({ ...withdrawn, privacyPolicyVersion: PRIVACY_POLICY_VERSION }));
    assert.equal(await db.meetingDelivery.count({ where: { registrationId: legacy.id } }), 0);
    // Retention and processing restrictions still stop otherwise eligible new requests.
    for (const [index, data] of [{ processingRestrictedAt: new Date() }, { retentionExpiresAt: new Date(0) }].entries()) {
      const target = registrations[index]!;
      await db.meetingRegistration.update({ where: { id: target.id }, data });
      const job = await db.meetingDelivery.findFirstOrThrow({ where: { registrationId: target.id, kind: 'confirmation' } });
      await db.meetingDelivery.update({ where: { id: job.id }, data: { state: 'pending', dueAt: new Date() } });
      await deliverMeetingJob(db, google, job.id);
      assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: job.id } })).state, 'cancelled');
    }
    assert.equal(messages.length, 13);
    console.log('PASS: six desktop/mobile form submissions -> actual routes -> isolated SQL; timestamps/policy version, empty consent, retry deduplication, Calendar/Meet, confirmations/reminders/admin notifications, automatic delivery without extra configuration, historical consent/withdrawal, restrictions and retention. All Google calls mocked; no real communications.');
  } finally {
    await browser?.close(); globalThis.fetch = originalFetch;
    await db.$disconnect();
    assert.match(database, /^tm_checkbox_free_test_[a-f0-9]{32}$/);
    await admin.$executeRawUnsafe(`IF DB_ID('${database}') IS NOT NULL BEGIN ALTER DATABASE [${database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${database}]; END`);
    await admin.$disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
