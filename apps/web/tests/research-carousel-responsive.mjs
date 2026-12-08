/* global console, document, getComputedStyle, innerWidth, scrollTo, scrollY, URL, MouseEvent */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { chromium } from 'playwright';

const baseline = process.argv.includes('--baseline');
const directory = 'private/research-carousel-review';
await mkdir(directory, { recursive: true });
const paths = ['/stress-and-anxiety', '/health', '/brain-function', '/relationships', '/peace'];
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 390, height: 950 }, reducedMotion: 'reduce', hasTouch: true });
await context.route('**/*', route => new URL(route.request().url()).origin === 'http://localhost:31997' && ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort());
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const cdp = await context.newCDPSession(page);
async function swipe(locator, vertical = false) {
  const rect = await locator.boundingBox();
  const x = rect.x + rect.width * .8, y = Math.max(110, rect.y + Math.min(rect.height / 2, 110));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 12; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - (vertical ? 4 : rect.width * .7) * i / 12, y: y - (vertical ? 120 : 3) * i / 12 }] });
    await page.waitForTimeout(20);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(400);
}
try {
  for (const path of paths) {
    assert.equal((await page.goto(`http://localhost:31997${path}`, { waitUntil: 'networkidle', timeout: 60000 })).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
    const section = page.locator('section[aria-labelledby$="-research-carousel-heading"]');
    const key = path.slice(1);
    const publications = await section.locator('article').evaluateAll(cards => cards.map(card => ({
      authors: card.querySelector('[class*="__authors"]').textContent,
      source: card.querySelector('[class*="__source"]').textContent,
      url: card.querySelector('a').href,
      target: card.querySelector('a').target,
      rel: card.querySelector('a').rel,
    })));
    if (baseline) {
      await page.setViewportSize({ width: 390, height: 950 });
      await page.waitForTimeout(200);
      const size = await section.evaluate(element => ({ sectionHeight: element.getBoundingClientRect().height, cardHeight: element.querySelector('article').getBoundingClientRect().height, cardWidth: element.querySelector('article').getBoundingClientRect().width }));
      await writeFile(`${directory}/${key}-baseline.json`, JSON.stringify({ publications, ...size }, null, 2));
      console.log(`PASS baseline ${path}: ${publications.length} publications, mobile card ${size.cardWidth} × ${size.cardHeight}px`);
      continue;
    }
    const previous = JSON.parse(await readFile(`${directory}/${key}-baseline.json`, 'utf8'));
    assert.deepEqual(publications, previous.publications, `All original publication details preserved: ${path}`);
    assert.equal(await section.locator('h2').textContent(), 'სამეცნიერო კვლევები');
    const viewport = section.locator('[aria-label="კვლევების ბარათები"]');
    const navigation = section.getByRole('group', { name: 'კვლევების ნავიგაცია', exact: true });
    const results = [];
    for (const width of [320, 390, 430, 639, 640, 768, 820, 1023, 1024, 1279, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 950 });
      await section.evaluate(element => scrollTo(0, element.getBoundingClientRect().top + scrollY - 90));
      await page.waitForTimeout(200);
      const metrics = await section.evaluate(element => {
        const viewport = element.querySelector('[aria-label="კვლევების ბარათები"]');
        const card = element.querySelector('article');
        return { sectionHeight: element.getBoundingClientRect().height, cardHeight: card.getBoundingClientRect().height, cardWidth: card.getBoundingClientRect().width, viewportWidth: viewport.clientWidth, visible: Number(getComputedStyle(viewport).getPropertyValue('--visible-cards')), pageWidth: document.documentElement.scrollWidth, width: innerWidth };
      });
      assert.ok(metrics.pageWidth <= width + 1, `No horizontal page overflow: ${path} ${width}`);
      assert.equal(metrics.visible, width < 640 ? 1 : width < 1280 ? 2 : 3);
      assert.equal(await navigation.isVisible(), width < 1024);
      if (width < 640) assert.ok(metrics.cardWidth >= metrics.viewportWidth - 10, 'Full-width mobile card');
      if (width === 390) {
        assert.ok(metrics.sectionHeight < previous.sectionHeight * .85, `Substantially shorter mobile section ${path}: ${metrics.sectionHeight} vs ${previous.sectionHeight}`);
        assert.ok(metrics.cardWidth > previous.cardWidth, 'Wider mobile cards');
      }
      assert.equal(await section.locator('article a').count(), publications.length);
      assert.equal(await section.locator('article a a, article button').count(), 0);
      if ([390, 820, 1440].includes(width)) await page.screenshot({ path: `${directory}/${key}-${width}.png` });
      results.push(metrics);
    }
    await page.setViewportSize({ width: 390, height: 950 });
    await section.evaluate(element => scrollTo(0, element.getBoundingClientRect().top + scrollY - 90));
    await page.waitForTimeout(250);
    await navigation.getByRole('button', { name: / · 1 \// }).click();
    await navigation.getByRole('button', { name: 'შემდეგი ბარათი', exact: true }).click();
    await page.waitForTimeout(200);
    assert.match(await navigation.locator('[aria-current]').getAttribute('aria-label'), / · 2 \//);
    await navigation.getByRole('button', { name: / · 1 \// }).click();
    await page.waitForTimeout(200);
    await swipe(viewport);
    assert.match(await navigation.locator('[aria-current]').getAttribute('aria-label'), / · 2 \//);
    const beforeScroll = await page.evaluate(() => scrollY);
    await swipe(viewport, true);
    assert.ok(await page.evaluate(() => scrollY) > beforeScroll, 'Vertical page scrolling remains available');
    assert.match(await navigation.locator('[aria-current]').getAttribute('aria-label'), / · 2 \//);
    assert.equal(context.pages().length, 1, 'Swipe did not open any publication');
    const prevented = await viewport.evaluate(element => {
      const anchor = element.querySelector('article:not([inert]) a');
      return !anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    });
    assert.equal(prevented, true, 'Post-swipe click is suppressed');
    await viewport.focus(); await page.keyboard.press('End'); await page.waitForTimeout(200);
    assert.equal(await navigation.getByRole('button', { name: 'შემდეგი ბარათი', exact: true }).isDisabled(), true);
    await page.keyboard.press('Home'); await page.waitForTimeout(200);
    assert.equal(await navigation.getByRole('button', { name: 'წინა ბარათი', exact: true }).isDisabled(), true);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'A');
    // Ordinary taps anywhere on the anchor open exactly the original destination.
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({ width, height: 950 });
      await section.evaluate(element => scrollTo(0, element.getBoundingClientRect().top + scrollY - 90));
      await page.waitForTimeout(200);
      const anchor = section.locator('article:not([inert]) a').first();
      const expected = await anchor.getAttribute('href');
      const popupPromise = context.waitForEvent('page');
      const requestPromise = context.waitForEvent('request', request => request.url() === new URL(expected).href);
      await anchor.click({ position: { x: 10, y: 10 } });
      const popup = await popupPromise;
      assert.equal((await requestPromise).url(), new URL(expected).href);
      await popup.close();
    }
    await writeFile(`${directory}/${key}-results.json`, JSON.stringify(results, null, 2));
    console.log(`PASS ${path}: content, responsive layout, compactness, dots/arrows, touch, scrolling, swipe click guard, keyboard and full-card links`);
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
