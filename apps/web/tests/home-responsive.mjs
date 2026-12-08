/* global console, URL, document, getComputedStyle, innerWidth, scrollTo, scrollY */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

// Read-only homepage checks: no fixtures, submissions, external navigation or delivery calls.
const origin = 'http://localhost:31997';
const directory = 'private/home-responsive-review';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', hasTouch: true });
await context.route('**/*', route => {
  const request = route.request();
  return new URL(request.url()).origin === origin && ['GET', 'HEAD'].includes(request.method()) ? route.continue() : route.abort();
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const results = [];
const visible = async locator => (await locator.all()).reduce(async (count, item) => await count + Number(await item.isVisible()), Promise.resolve(0));
const pause = () => page.waitForTimeout(180);

try {
  assert.equal((await page.goto(origin, { waitUntil: 'networkidle', timeout: 60000 })).status(), 200);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 375, 390, 430, 539, 540, 767, 768, 819, 820, 821, 1023, 1024, 1099, 1100, 1101, 1239, 1240, 1241, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => scrollTo(0, 0));
    await pause();
    const dimensions = await page.evaluate(() => {
      const heading = document.querySelector('#hero-heading');
      const words = Array.from(heading.querySelectorAll('span')).map(span => {
        const range = document.createRange(); range.selectNodeContents(span);
        return Array.from(range.getClientRects()).map(rect => ({ left: rect.left, right: rect.right, top: rect.top }));
      });
      const header = document.querySelector('header > div');
      const items = Array.from(header.children).filter(element => getComputedStyle(element).display !== 'none').map(element => element.getBoundingClientRect().toJSON());
      return { scroll: document.documentElement.scrollWidth, width: innerWidth, words, items, color: getComputedStyle(heading).color, heroHeight: document.querySelector('#about').getBoundingClientRect().height };
    });
    assert.ok(dimensions.scroll <= width + 1, `Page overflow at ${width}: ${dimensions.scroll}`);
    assert.equal(dimensions.words.length, 2);
    for (const word of dimensions.words) {
      assert.equal(word.length, 1, `Broken Georgian word at ${width}`);
      assert.ok(word[0].left >= 0 && word[0].right <= width + 1, `Clipped heading at ${width}`);
    }
    assert.ok(dimensions.words[1][0].top > dimensions.words[0][0].top, `Two-line heading at ${width}`);
    for (let i = 1; i < dimensions.items.length; i++) assert.ok(dimensions.items[i].left >= dimensions.items[i - 1].right, `Header overlap at ${width}`);
    assert.equal(await page.getByRole('navigation', { name: 'მთავარი ნავიგაცია', exact: true }).isVisible(), width >= 1240);
    assert.equal(await page.locator('#site-mobile-menu-trigger').isVisible(), width < 1240);
    assert.equal(await visible(page.locator('[aria-labelledby="latest-posts-heading"] article')), width < 768 ? 1 : width < 1024 ? 2 : 3);
    const media = page.locator('ul[aria-label="მედიის ბარათები"]');
    const mediaSizes = await media.evaluate(element => ({ client: element.clientWidth, scroll: element.scrollWidth }));
    assert.equal(mediaSizes.scroll > mediaSizes.client + 1, width < 820);
    assert.equal(await page.getByRole('tablist', { name: 'რატომ TM' }).isVisible(), width >= 1100);
    if (width < 768) {
      assert.equal(dimensions.color, 'rgb(255, 255, 255)');
      const panel = page.getByRole('tabpanel');
      const order = await panel.evaluate(element => ['h2', 'img', '[role="group"]', 'p', 'a'].map(selector => element.querySelector(selector).getBoundingClientRect().top));
      for (let i = 1; i < order.length; i++) assert.ok(order[i] > order[i - 1], `Benefit mobile order at ${width}: ${order}`);
    }
    if ([320, 390, 768, 820, 1024, 1240, 1440, 1920].includes(width)) {
      await page.screenshot({ path: `${directory}/home-${width}.png`, fullPage: true });
    }
    results.push({ width, ...dimensions, articles: width < 768 ? 1 : width < 1024 ? 2 : 3 });
  }
  console.log('PASS widths, breakpoint edges, whole-word heading, header fit, media grid, latest counts, benefit order and no page overflow');

  await page.setViewportSize({ width: 390, height: 844 });
  const mediaNavigation = page.getByRole('group', { name: 'მედიის ბარათების ნავიგაცია' });
  const media = page.locator('ul[aria-label="მედიის ბარათები"]');
  await mediaNavigation.getByRole('button', { name: 'შემდეგი ბარათი', exact: true }).click();
  await pause();
  await page.waitForFunction(() => document.querySelector('[aria-label="მედიის ბარათების ნავიგაცია"] [aria-current]')?.getAttribute('aria-label')?.startsWith('Axios'));
  const mediaHeight = (await media.boundingBox()).height;
  await mediaNavigation.getByRole('button', { name: /Cleveland Clinic/ }).click();
  await pause();
  assert.equal(await mediaNavigation.getByRole('button', { name: 'შემდეგი ბარათი', exact: true }).isDisabled(), true);
  assert.equal((await media.boundingBox()).height, mediaHeight);
  await media.focus();
  await page.keyboard.press('Home'); await pause();
  assert.equal(await mediaNavigation.getByRole('button', { name: 'წინა ბარათი', exact: true }).isDisabled(), true);

  // Dispatch native touch sequences through the browser, rather than assigning scrollLeft.
  const cdp = await context.newCDPSession(page);
  async function swipe(locator, vertical = false) {
    await locator.scrollIntoViewIfNeeded();
    const rect = await locator.boundingBox();
    const x = rect.x + rect.width * .8, y = Math.max(100, rect.y + Math.min(rect.height / 2, 150));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - (vertical ? 5 : rect.width * .65) * i / 10, y: y - (vertical ? 120 : 3) * i / 10 }] });
      await page.waitForTimeout(20);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(450);
  }
  await swipe(media);
  assert.match(await mediaNavigation.locator('[aria-current]').getAttribute('aria-label'), /Axios/);
  console.log('PASS media arrows, direct indicators, native touch scrolling, keyboard navigation and stable card height');

  const panel = page.getByRole('tabpanel');
  const benefitsNavigation = page.getByRole('group', { name: 'სარგებლის ნავიგაცია' });
  const destinations = [];
  for (let i = 0; i < 5; i++) {
    const activePanel = page.getByRole('tabpanel');
    destinations.push(await activePanel.locator('a').getAttribute('href'));
    assert.equal(await activePanel.locator('h2').textContent(), await activePanel.locator('[role="status"]').textContent().then(text => text.split(' · ')[0]));
    await benefitsNavigation.getByRole('button', { name: 'შემდეგი ბარათი', exact: true }).click();
  }
  assert.equal(new Set(destinations).size, 5);
  await swipe(panel.locator('img'));
  assert.equal(await page.getByRole('tabpanel').getAttribute('aria-label'), 'გულის ჯანმრთელობა');
  const beforeVertical = await page.evaluate(() => scrollY);
  await swipe(page.getByRole('tabpanel').locator('img'), true);
  assert.equal(await page.getByRole('tabpanel').getAttribute('aria-label'), 'გულის ჯანმრთელობა');
  assert.ok(await page.evaluate(() => scrollY) > beforeVertical, 'Vertical page scrolling remains available');
  await benefitsNavigation.getByRole('button', { name: /უკეთესი ძილი/ }).click();
  assert.equal(await page.getByRole('tabpanel').getAttribute('aria-label'), 'უკეთესი ძილი');
  console.log('PASS all five benefits, synchronized titles/descriptions/images/links, touch swipe, direct selection and vertical scroll');

  await page.evaluate(() => scrollTo(0, 0));
  await page.locator('#site-mobile-menu-trigger').click();
  const drawer = page.getByRole('dialog', { name: 'მენიუ', exact: true });
  const why = drawer.getByRole('button', { name: 'რატომ TM?', exact: true });
  assert.equal(await why.getAttribute('aria-expanded'), 'false');
  const submenuId = await why.getAttribute('aria-controls');
  assert.equal(await page.locator(`[id="${submenuId}"]`).isVisible(), false);
  await why.focus(); await page.keyboard.press('Enter');
  assert.equal(await why.getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator(`[id="${submenuId}"] a`).count(), 6);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '/stress-and-anxiety');
  await why.click();
  assert.equal(await why.getAttribute('aria-expanded'), 'false');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#site-mobile-menu-trigger').evaluate(element => element === document.activeElement), true);
  await page.locator('#site-mobile-menu-trigger').click();
  assert.equal(await why.getAttribute('aria-expanded'), 'false');
  await why.click();
  await drawer.screenshot({ path: `${directory}/drawer-expanded-390.png` });
  await page.keyboard.press('Escape');
  console.log('PASS Why TM accordion default/collapse/reopen, keyboard activation, submenu order and focus return');

  await page.setViewportSize({ width: 1440, height: 1000 });
  const tabs = page.getByRole('tablist', { name: 'რატომ TM' });
  await tabs.getByRole('tab').first().click();
  await page.keyboard.press('End');
  assert.equal(await tabs.getByRole('tab', { selected: true }).textContent(), 'გონებრივი სიცხადე');
  const desktopWhy = page.getByRole('navigation', { name: 'მთავარი ნავიგაცია', exact: true }).getByRole('button', { name: 'რატომ TM?' });
  await desktopWhy.focus(); await page.keyboard.press('Enter');
  assert.equal(await desktopWhy.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await desktopWhy.getAttribute('aria-expanded'), 'false');
  assert.deepEqual(errors, []);
  await writeFile(`${directory}/results.json`, JSON.stringify({ results, errors }, null, 2));
  console.log('PASS desktop tab keyboard controls, unchanged desktop dropdown and no browser runtime errors');
} finally {
  await browser.close();
}
