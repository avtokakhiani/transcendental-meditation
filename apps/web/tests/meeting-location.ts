import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { z } from 'zod';
import { chromium, type Locator } from 'playwright';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { tmCenterLocation } from '../src/content/location';
import { meetingMapsUrlSchema } from '../src/lib/meeting-location';
import { twelveMonthsAfter } from '../src/lib/privacy-retention';
import { meetingConfirmationSchema } from '../src/lib/meetings';
import { meetingLinks, WORKSPACE_ACCOUNT } from '../src/server/meeting-workspace-policy';
import { prepareMeetingCalendar } from '../src/server/meeting-calendar';
import { renderMeetingEmail } from '../src/server/meeting-delivery';
import { saveMeetingData } from '../src/server/services/meeting-administration';
import { saveTeacherData } from '../src/server/services/teachers';
import { GoogleRequestFailure } from '../src/server/google-workspace';

type State = { error?: string; success?: string };
const localTime = (date: Date) => new Date(date.getTime() + 4 * 3600000).toISOString().slice(0, 16);

async function main() {
  process.loadEnvFile('.env');
  const source = process.env.DATABASE_URL!;
  assert.match(source, /^sqlserver:\/\/(localhost|127\.0\.0\.1):(1434|15434);/);
  const database = `tm_location_test_${randomUUID().replaceAll('-', '')}`;
  assert.match(database, /^tm_location_test_[a-f0-9]{32}$/);
  const url = source.replace(/database=[^;]+/i, `database=${database}`);
  const admin = createPrismaClient({ url: source, log: [] });
  const db = createPrismaClient({ url, log: [] });
  const browser = await chromium.launch({ channel: 'chrome' });
  const originalFetch = globalThis.fetch;
  try {
    const actor = await admin.user.findFirstOrThrow({ where: { role: 'admin', isActive: true }, select: { id: true } });
    await admin.$executeRawUnsafe(`CREATE DATABASE [${database}]`);
    execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'], {
      env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe',
    });
    // Execute the actual save action with only auth, DB and cache boundaries replaced.
    const teacherId = (await db.teacher.findFirstOrThrow({ where: { isActive: true } })).id;
    // Browser pages use real local auth; no fixture is ever saved in the site's DB.
    const imports: Record<string, unknown> = {
      zod: { z }, 'next/cache': { revalidatePath() {} },
      '@/server/auth': { requirePrivacyAdministrator: async () => actor },
      '@/server/db': { prisma: db }, '@/lib/privacy-retention': { twelveMonthsAfter },
      '@/lib/meeting-location': { meetingMapsUrlSchema },
      '@/server/services/meeting-administration': { saveMeetingData },
      '@/server/services/teachers': { saveTeacherData },
      '@/server/meeting-notifications': { notifyMeetingRegistration() { throw new Error('Unrelated notification retry forbidden'); } },
    };
    const { outputText } = ts.transpileModule(await readFile('src/app/admin/(panel)/meetings/actions.ts', 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    });
    const loaded = { exports: {} as { saveMeeting?: (state: State, data: FormData) => Promise<State> } };
    runInNewContext(outputText, { module: loaded, exports: loaded.exports, Date, Error, FormData,
      require(id: string) { assert(Object.hasOwn(imports, id), `Unexpected action dependency: ${id}`); return imports[id]; } });
    const saveMeeting = loaded.exports.saveMeeting!;
    globalThis.fetch = async () => { throw new Error('Real Google requests forbidden'); };
    const startsAt = new Date(Math.floor(Date.now() / 60000) * 60000 + 4 * 86400000);
    const start = localTime(startsAt);
    const base = 'http://localhost:31997';
    await mkdir('private/meeting-location-review', { recursive: true });
    let submissions = 0;
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 1100 }, reducedMotion: 'reduce' });
      const payload = Buffer.from(JSON.stringify({ userId: actor.id, expiresAt: Date.now() + 1800000 })).toString('base64url');
      const signature = createHmac('sha256', process.env.AUTH_SECRET!).update(payload).digest('base64url');
      await context.addCookies([{ name: 'tm_session', value: `${payload}.${signature}`, url: base, httpOnly: true, sameSite: 'Lax' }]);
      await context.route('**/*', route => {
        const request = route.request();
        if (new URL(request.url()).origin !== base || !['GET', 'HEAD'].includes(request.method())) return route.abort();
        return route.continue();
      });
      const page = await context.newPage();
      if (width === 1440) {
        await page.goto(base + '/about', { timeout: 180000 });
        assert.deepEqual(await page.locator('address p').allTextContents(), [tmCenterLocation.city, tmCenterLocation.street, tmCenterLocation.entrance]);
        assert.equal(await page.locator(`a[href="${tmCenterLocation.mapsUrl}"]`).count(), 1);
        assert.equal(await page.locator('iframe').getAttribute('src'), tmCenterLocation.embedUrl);
      }
      await page.goto(base + '/admin/meetings', { timeout: 180000 });
      await page.waitForLoadState('networkidle');
      const form = page.locator('form:has(input[name="id"][value=""]):has(input[name="startsAt"])');
      await form.waitFor();
      assert.equal(await form.locator('[name=format]').inputValue(), 'online');
      assert.equal(await form.locator('[name=location]').inputValue(), '');
      assert.equal(await form.locator('[name=mapsUrl]').count(), 0);
      async function schedule() {
        await form.locator('input[type=date]').nth(0).fill(start.split('T')[0]!);
        await form.locator('input[inputmode=numeric]').nth(0).fill(start.split('T')[1]!);
        assert.equal(await form.locator('input[name=startsAt]').inputValue(), start);
      }
      async function saveForm(target: Locator) {
        const entries = await target.evaluate(element => [...new FormData(element as HTMLFormElement).entries()]);
        const data = new FormData();
        for (const [key, value] of entries) { assert.equal(typeof value, 'string'); data.set(key, value as string); }
        const result = await saveMeeting({}, data);
        assert(!result.error, `${result.error}: ${JSON.stringify(Object.fromEntries(entries.filter(([key]) => ['id', 'startsAt', 'endsAt', 'registrationClosesAt', 'format', 'location', 'mapsUrl', 'capacity'].includes(key))))}`);
        assert(result.success);
        submissions++;
      }
      await schedule();
      await form.locator('[name=format]').selectOption('in_person');
      assert.equal(await form.locator('[name=location]').inputValue(), tmCenterLocation.address);
      assert.equal(await form.locator('[name=mapsUrl]').inputValue(), tmCenterLocation.mapsUrl);
      if (width === 1440) await saveForm(form);
      const customAddress = `SYNTHETIC SAVED LOCATION ${width}`;
      const customMaps = `https://www.google.com/maps?q=41.72,44.79&label=synthetic${width}`;
      await form.locator('[name=location]').fill(customAddress);
      await form.locator('[name=mapsUrl]').fill(customMaps);
      await form.locator('[name=format]').selectOption('online');
      await form.locator('[name=format]').selectOption('in_person');
      assert.equal(await form.locator('[name=location]').inputValue(), customAddress);
      assert.equal(await form.locator('[name=mapsUrl]').inputValue(), customMaps);
      await form.locator('[name=mapsUrl]').fill('');
      await form.locator('[name=format]').selectOption('online');
      await form.locator('[name=format]').selectOption('in_person');
      assert.equal(await form.locator('[name=mapsUrl]').inputValue(), '', 'Do not repopulate a deliberately cleared field');
      await form.locator('[name=mapsUrl]').fill(customMaps);
      await saveForm(form);
      await form.screenshot({ path: `private/meeting-location-review/admin-${width}.png` });
      assert(await form.evaluate(element => element.scrollWidth <= element.clientWidth + 1));
      if (width === 1440) {
        await page.reload(); await page.waitForLoadState('networkidle'); await form.waitFor(); await schedule(); await saveForm(form);
      }
      await context.close();
    }
    assert.equal(submissions, 4);
    const records = await db.introductoryMeeting.findMany({ orderBy: { createdAt: 'asc' } });
    const defaults = records.find(meeting => meeting.location === tmCenterLocation.address)!;
    assert.equal(defaults.mapsUrl, tmCenterLocation.mapsUrl);
    const online = records.find(meeting => meeting.format === 'online')!;
    assert.equal(online.location, null); assert.equal(online.mapsUrl, null);
    for (const record of records) {
      assert.equal(record.status, 'draft');
      if (record !== defaults && record !== online) assert(record.mapsUrl?.includes(record.location!.split(' ').at(-1)!));
    }
    function dataFor(record: typeof records[number], overrides: Record<string, string> = {}) {
      const values = { id: record.id, startsAt: localTime(record.startsAt), endsAt: localTime(record.endsAt!),
        registrationClosesAt: '', format: record.format, location: record.location || '', mapsUrl: record.mapsUrl || '',
        joiningInstructions: '', status: record.status, capacity: '', ...overrides };
      const data = new FormData(); for (const [key, value] of Object.entries(values)) data.set(key, value); data.append('teacherIds', teacherId); return data;
    }
    const legacy = await db.introductoryMeeting.create({ data: { startsAt, endsAt: new Date(startsAt.getTime() + 3600000),
      format: 'in_person', location: 'LEGACY SAVED ADDRESS', status: 'open', calendarState: 'ready' } });
    const legacyData = dataFor(legacy); legacyData.delete('mapsUrl');
    assert((await saveMeeting({}, legacyData)).success);
    const preserved = await db.introductoryMeeting.findUniqueOrThrow({ where: { id: legacy.id } });
    assert.equal(preserved.location, legacy.location); assert.equal(preserved.mapsUrl, null); assert.equal(preserved.calendarState, 'ready');
    assert.equal(new URL(meetingLinks(preserved).mapsUrl).searchParams.get('query'), legacy.location);
    const events = new Map<string, Record<string, unknown>>();
    const google = { async request(endpoint: string, method = 'GET', body?: unknown): Promise<Record<string, unknown>> {
      assert(endpoint.startsWith('https://www.googleapis.com/calendar/v3/'));
      if (method === 'GET') {
        const event = events.get(endpoint.split('/').at(-1)!); if (!event) throw new GoogleRequestFailure(404, false); return event;
      }
      assert(endpoint.includes('sendUpdates=none'));
      const input = body as Record<string, unknown>;
      assert(!('attendees' in input));
      if (method === 'PATCH') {
        const id = new URL(endpoint).pathname.split('/').at(-1)!;
        const event = { ...events.get(id), ...input }; events.set(id, event); return event;
      }
      assert.equal(method, 'POST');
      const event = { ...input, etag: 'synthetic-etag', organizer: { email: WORKSPACE_ACCOUNT },
        ...(input.conferenceData ? { conferenceData: { conferenceSolution: { key: { type: 'hangoutsMeet' } },
          entryPoints: [{ entryPointType: 'video', uri: 'https://meet.google.com/abc-defg-hij' }] } } : {}) };
      events.set(String(input.id), event); return event;
    } };
    for (const record of records) {
      assert((await saveMeeting({}, dataFor(record, { status: 'open' }))).success);
      await prepareMeetingCalendar(db, google, record.id);
      const saved = await db.introductoryMeeting.findUniqueOrThrow({ where: { id: record.id }, include: { teachers: { include: { teacher: true } } } });
      const event = events.get(saved.calendarEventId!)!;
      assert.equal(saved.calendarState, 'ready');
      const links = meetingLinks(saved);
      assert(meetingConfirmationSchema.safeParse({ format: saved.format, startsAt: saved.startsAt.toISOString(),
        meetUrl: saved.meetUrl, address: saved.location, ...links }).success);
      for (const kind of ['confirmation', 'reminder']) {
        const email = renderMeetingEmail(saved, 'Synthetic', kind);
        if (saved.format === 'in_person') {
          assert(email.text.includes(saved.location!)); assert(email.text.includes(saved.mapsUrl!));
          assert(email.html!.includes(saved.mapsUrl!.replaceAll('&', '&amp;')));
        } else assert(email.text.includes(saved.meetUrl!));
      }
      if (saved.format === 'in_person') {
        assert.equal(event.location, saved.location); assert.equal(event.description, saved.mapsUrl);
        const calendar = new URL(links.calendarUrl);
        assert.equal(calendar.searchParams.get('location'), saved.location);
        assert.equal(calendar.searchParams.get('details'), saved.mapsUrl);
      } else {
        assert.equal(event.location, undefined); assert.equal(event.description, undefined);
        assert.equal(links.mapsUrl, ''); assert(saved.meetUrl);
      }
    }
    const customized = records.find(meeting => meeting.location?.startsWith('SYNTHETIC'))!;
    const updatedMaps = 'https://maps.app.goo.gl/SyntheticChangedDestination';
    assert((await saveMeeting({}, dataFor(customized, { status: 'open', mapsUrl: updatedMaps }))).success);
    assert.equal((await db.introductoryMeeting.findUniqueOrThrow({ where: { id: customized.id } })).calendarState, 'pending');
    await prepareMeetingCalendar(db, google, customized.id); await prepareMeetingCalendar(db, google, customized.id);
    const updated = await db.introductoryMeeting.findUniqueOrThrow({ where: { id: customized.id } });
    assert.equal(events.get(updated.calendarEventId!)!.description, updatedMaps);
    assert.equal((await db.introductoryMeeting.findUniqueOrThrow({ where: { id: defaults.id } })).mapsUrl, tmCenterLocation.mapsUrl);
    await db.meetingRegistration.create({ data: { meetingId: updated.id, firstName: 'Synthetic', lastName: 'Test',
      email: 'location-test@example.invalid', phone: '+995511111111', retentionExpiresAt: startsAt } });
    assert((await saveMeeting({}, dataFor(updated, { mapsUrl: tmCenterLocation.mapsUrl }))).error, 'Location-link changes follow the existing registered-meeting edit restriction');
    assert.equal((await db.introductoryMeeting.findUniqueOrThrow({ where: { id: updated.id } })).mapsUrl, updatedMaps);
    for (const value of ['javascript:alert(1)', 'https://example.invalid/maps', 'https://maps.app.goo.gl.evil.invalid/place']) assert(!meetingMapsUrlSchema.safeParse(value).success);
    console.log('PASS: actual desktop/mobile admin prefill/editing, shared About Us values, four saves through the real action into isolated SQL, independent saved locations, legacy preservation, saved links in confirmations/reminders/Calendar, Calendar resync and unchanged online behavior. No real Google calls or site DB writes.');
  } finally {
    globalThis.fetch = originalFetch; await browser.close(); await db.$disconnect();
    assert.match(database, /^tm_location_test_[a-f0-9]{32}$/);
    await admin.$executeRawUnsafe(`IF DB_ID('${database}') IS NOT NULL BEGIN ALTER DATABASE [${database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${database}]; END`);
    await admin.$disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
