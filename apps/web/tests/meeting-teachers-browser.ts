import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { defaultTeacherIds } from '../src/lib/meeting-teachers';

async function main() {
  process.loadEnvFile('.env');
  assert.match(process.env.DATABASE_URL!, /^sqlserver:\/\/(localhost|127\.0\.0\.1):1434;/);
  const db = createPrismaClient();
  const id = randomUUID(), base = 'http://localhost:31997';
  const name = `Synthetic UI Teacher ${id}`;
  const out = await mkdtemp(path.join(tmpdir(), 'learntm-teachers-ui-'));
  const browser = await chromium.launch({ channel: 'chrome' });
  let teacherId: string | undefined;
  try {
    const actor = await db.user.findFirstOrThrow({ where: { role: 'admin', isActive: true }, select: { id: true } });
    const initialTeachers = await db.teacher.findMany();
    const initial = initialTeachers.find(teacher => teacher.isActive)!;
    assert(initial);
    const startsAt = new Date(Math.floor(Date.now() / 60000) * 60000 + 6 * 86400000);
    await db.introductoryMeeting.create({ data: { id, format: 'online', status: 'open', startsAt,
      endsAt: new Date(startsAt.getTime() + 3600000), calendarState: 'ready',
      calendarEventId: 'synthetic-ui-event', meetUrl: 'https://meet.google.com/abc-defg-hij',
      teachers: { create: { teacherId: initial.id } } } });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const payload = Buffer.from(JSON.stringify({ userId: actor.id, expiresAt: Date.now() + 1800000 })).toString('base64url');
    const signature = createHmac('sha256', process.env.AUTH_SECRET!).update(payload).digest('base64url');
    await context.addCookies([{ name: 'tm_session', value: `${payload}.${signature}`, url: base, httpOnly: true, sameSite: 'Lax' }]);
    await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
    const page = await context.newPage();
    const renderCards = async (kind: string, names: string[]) => {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        const response = await page.goto(base + '/introductory-meeting', { timeout: 180000 });
        assert.equal(response!.status(), 200);
        const card = page.locator('li').filter({ has: page.locator(`time[datetime="${startsAt.toISOString()}"]`) });
        await card.waitFor();
        const label = names.length === 1 ? 'მასწავლებელი:' : 'მასწავლებლები:';
        assert((await card.innerText()).includes(label));
        for (const fullName of names) assert((await card.innerText()).includes(fullName));
        assert.equal(await card.locator('form').count(), 0);
        await page.evaluate(() => document.fonts.ready);
        await card.screenshot({ path: path.join(out, `${kind}-${width}-collapsed.png`) });
        await card.getByRole('button').first().click();
        await card.locator('form').waitFor();
        assert((await card.innerText()).includes(label));
        for (const fullName of names) assert((await card.innerText()).includes(fullName));
        assert(await card.evaluate(element => element.scrollWidth <= element.clientWidth));
        await card.screenshot({ path: path.join(out, `${kind}-${width}-expanded.png`) });
      }
    };
    await renderCards('single', [initial.fullName]);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(base + '/admin/meetings', { timeout: 180000 });
    const newMeeting = page.locator('section').filter({ has: page.getByRole('heading', { name: 'ახალი შეხვედრა', exact: true }) });
    assert.deepEqual(await newMeeting.locator('input[name="teacherIds"]:checked').evaluateAll(inputs => inputs.map(input => (input as HTMLInputElement).value)), defaultTeacherIds(initialTeachers));
    const directory = page.locator('section').filter({ has: page.getByRole('heading', { name: 'მასწავლებლები', exact: true }) });
    const create = directory.locator('form').first();
    await create.locator('[name="fullName"]').fill(name);
    await create.getByRole('button').click();
    await page.waitForFunction(text => [...document.querySelectorAll('summary')].some(element => element.textContent === text), name);
    teacherId = (await db.teacher.findFirstOrThrow({ where: { fullName: name } })).id;
    assert.equal(await newMeeting.locator('input[name="teacherIds"]:checked').count(), 0);
    const teacher = directory.locator('details').filter({ has: page.locator('summary', { hasText: name }) });
    await teacher.locator('summary').click();
    await teacher.locator('[name="fullName"]').fill(name + ' Edited');
    await teacher.locator('[name="isActive"]').uncheck();
    await teacher.getByRole('button').click();
    await page.waitForFunction(text => [...document.querySelectorAll('summary')].some(element => element.textContent?.includes(text)), name + ' Edited (არააქტიური)');
    assert.equal((await db.teacher.findUniqueOrThrow({ where: { id: teacherId } })).isActive, false);
    await teacher.locator('[name="isActive"]').check();
    await teacher.getByRole('button').click();
    await page.waitForFunction(text => [...document.querySelectorAll('summary')].some(element => element.textContent === text), name + ' Edited');
    assert.equal((await db.teacher.findUniqueOrThrow({ where: { id: teacherId } })).isActive, true);
    const editor = page.locator(`form:has(input[name="id"][value="${id}"])`);
    await editor.locator('..').locator(':scope > summary').click();
    await editor.locator(`input[name="teacherIds"][value="${teacherId}"]`).check();
    await editor.getByRole('button', { name: 'შენახვა', exact: true }).click();
    await editor.getByRole('status').waitFor();
    assert.equal(await db.introductoryMeetingTeacher.count({ where: { meetingId: id } }), 2);
    const saved = await db.introductoryMeeting.findUniqueOrThrow({ where: { id } });
    assert.equal(saved.calendarState, 'ready'); assert.equal(saved.calendarEventId, 'synthetic-ui-event');
    assert.equal(saved.meetUrl, 'https://meet.google.com/abc-defg-hij');
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.screenshot({ path: path.join(out, `admin-${width}.png`), fullPage: true });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    }
    await renderCards('multiple', [initial.fullName, name + ' Edited']);
    console.log('PASS running local UI: teacher create/edit/deactivate/reactivate, sole default/multiple explicit selection, transactional assignment edit, unchanged Calendar/Meet, singular/plural cards collapsed/expanded at 390/1440px');
    console.log('Screenshots: ' + out);
    await context.close();
  } finally {
    await browser.close();
    await db.introductoryMeetingTeacher.deleteMany({ where: { meetingId: id } });
    await db.introductoryMeeting.deleteMany({ where: { id } });
    // Never remove any pre-existing directory entry.
    const created = teacherId ? { id: teacherId } : { fullName: name };
    await db.teacher.deleteMany({ where: created });
    await db.$disconnect();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
