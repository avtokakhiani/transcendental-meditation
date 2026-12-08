/* global document, getComputedStyle, innerWidth, URL, console */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const base = 'http://localhost:31997';
const notice = 'თქვენი მონაცემები დამუშავდება კონფიდენციალურობის პოლიტიკის შესაბამისად.';
const empty = 'ამჟამად გაცნობითი შეხვედრები დაგეგმილი არ არის. ახალი შეხვედრები მალე დაემატება.';
const browser = await chromium.launch({ channel: 'chrome' });
await mkdir('private/registration-review', { recursive: true });
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 } });
    let format = 'online', emptyList = false, submissions = 0;
    await context.route('**/*', route => {
      const request = route.request(), url = new URL(request.url());
      if (url.origin !== base) return route.abort();
      if (!['GET', 'HEAD'].includes(request.method())) { submissions++; return route.abort(); }
      if (url.pathname === '/api/meetings') return route.fulfill({ json: { meetings: emptyList ? [] : [{
        id: '11111111-1111-4111-8111-111111111111', startsAt: new Date(Date.now() + 86400000).toISOString(),
        format, location: format === 'in_person' ? 'SYNTHETIC PREVIEW ONLY' : null, remaining: 2, availability: 'open',
      }] } });
      return route.continue();
    });
    const page = await context.newPage();
    async function checkForm(form, name) {
      await form.waitFor();
      assert.equal(await form.locator('input[type="checkbox"], input[name="workspaceConsentVersion"]').count(), 0);
      const paragraph = form.locator('button[type="submit"] + p');
      assert.equal(await paragraph.innerText(), notice);
      assert.equal(await paragraph.locator('a').count(), 1);
      assert.equal(await paragraph.locator('a').innerText(), 'კონფიდენციალურობის პოლიტიკის');
      assert.equal(await paragraph.locator('a').getAttribute('href'), '/privacy-policy');
      const style = await paragraph.evaluate(p => ({ align: getComputedStyle(p).textAlign, size: parseFloat(getComputedStyle(p).fontSize), margin: parseFloat(getComputedStyle(p).marginTop) }));
      assert.equal(style.align, 'center'); assert(style.size >= 13); assert(style.margin >= 8);
      assert(!/Google|აშშ|თანხმობ/.test(await form.innerText()));
      await form.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `private/registration-review/${name}-${width}.png`, fullPage: true });
      await form.screenshot({ path: `private/registration-review/${name}-form-${width}.png` });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    for (format of ['online', 'in_person']) {
      assert.equal((await page.goto(base + '/introductory-meeting', { timeout: 180000 })).status(), 200);
      await page.locator('main button[aria-expanded="false"]').first().click();
      await checkForm(page.locator('form[action="/api/meetings/register"]'), format);
    }
    await page.goto(base + '/organizaciebitvis', { timeout: 180000 });
    await checkForm(page.locator('form[action="/api/corporate-inquiries"]'), 'corporate');
    // Exercise the actual selection modal as well as its standalone fallback.
    await page.locator('a[href="/introductory-meeting"]').filter({ visible: true }).first().click();
    const dialog = page.locator('dialog[open]');
    await dialog.waitFor();
    await dialog.evaluate(async element => { await Promise.all(element.getAnimations().map(animation => animation.finished)); });
    assert(!/Google|ტელეფონით/.test(await dialog.innerText()));
    await dialog.locator('button[aria-expanded="false"]').first().click();
    await checkForm(dialog.locator('form'), 'modal');
    await page.keyboard.press('Escape');
    emptyList = true;
    await page.locator('a[href="/introductory-meeting"]').filter({ visible: true }).first().click();
    await dialog.getByText(empty, { exact: true }).waitFor();
    await dialog.evaluate(async element => { await Promise.all(element.getAnimations().map(animation => animation.finished)); });
    const bounds = await dialog.boundingBox();
    assert(bounds.x >= 0 && bounds.x + bounds.width <= width + 1);
    assert(!/Google|ტელეფონით/.test(await dialog.innerText()));
    assert.equal(await dialog.locator('p').count(), 1);
    await page.screenshot({ path: `private/registration-review/empty-modal-${width}.png` });
    await page.keyboard.press('Escape');
    await page.goto(base + '/privacy-policy', { timeout: 180000 });
    await page.getByText('მონაცემთა გადაცემა ხორციელდება შესაბამისი მომსახურების ორგანიზებისა და მომხმარებელთან კომუნიკაციისთვის.', { exact: true }).waitFor();
    assert.equal(await page.locator('article a[href="https://workspace.google.com/intl/en/terms/subprocessors/"]').innerText(), 'Google-ის ვებგვერდზე');
    await page.screenshot({ path: `private/registration-review/privacy-${width}.png`, fullPage: true });
    assert.equal(submissions, 0);
    await context.close();
  }
  console.log('Desktop/mobile: both meeting formats, corporate form, selection modal, empty state and policy verified. Browser-only meeting fixtures; no submissions or external calls.');
} finally { await browser.close(); }
