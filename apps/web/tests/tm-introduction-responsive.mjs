/* global console, document, getComputedStyle, innerWidth, scrollTo */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { chromium } from 'playwright';

const baseline = process.argv.includes('--baseline');
const directory = 'private/tm-introduction-review';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' });
const errors = [];
const results = [];
page.on('pageerror', error => errors.push(error.message));
try {
  assert.equal((await page.goto('http://localhost:31997/blog/ra-aris-transtsendentuli-meditatsia', { waitUntil: 'networkidle', timeout: 60000 })).status(), 200);
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images).map(async image => { image.loading = 'eager'; await image.decode().catch(() => {}); }));
  });
  if (!baseline) await page.waitForFunction(() => Array.from(document.querySelectorAll('section[aria-labelledby="tm-maharishi-heading"] img, section[aria-labelledby="tm-tony-nader-heading"] img')).every(image => image.complete && image.naturalWidth > 0));
  for (const width of process.argv.includes('--desktop-only') ? [1024, 1280, 1440] : [320, 390, 768, 820, 1023, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(150);
    const metrics = await page.evaluate(() => {
      const section = id => document.querySelector(`section[aria-labelledby="${id}"]`);
      const box = element => { const rect = element.getBoundingClientRect(); return { top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width, height: rect.height }; };
      const comparison = section('tm-different-heading');
      const graphic = comparison.querySelector('figure img');
      const preceding = comparison.querySelector('figure').previousElementSibling;
      const following = document.querySelector('#tm-restful-alertness-heading');
      const body = [section('tm-intro-heading').nextElementSibling, ...['tm-not-heading', 'tm-different-heading', 'tm-restful-alertness-heading', 'tm-maharishi-heading', 'tm-tony-nader-heading'].map(section)];
      const texts = body.flatMap(element => Array.from(element.querySelectorAll('h2, p'))).filter(element => getComputedStyle(element).display !== 'none');
      const photographs = ['tm-maharishi-heading', 'tm-tony-nader-heading'].map(id => { const element = section(id); return { photo: box(element.querySelector('img')), copy: box(element.querySelector('h2').parentElement.parentElement) }; });
      return {
        width: innerWidth, scroll: document.documentElement.scrollWidth,
        gapAbove: box(graphic).top - box(preceding).bottom,
        gapBelow: box(following).top - box(graphic).bottom,
        graphic: box(graphic), photographs,
        texts: texts.map(element => { const css = getComputedStyle(element); return { text: element.textContent, align: css.textAlign, font: css.font, lineHeight: css.lineHeight, letterSpacing: css.letterSpacing, marginTop: css.marginTop, marginBottom: css.marginBottom, padding: css.padding }; }),
        heroAlign: getComputedStyle(document.querySelector('#tm-intro-heading')).textAlign,
      };
    });
    assert.ok(metrics.scroll <= width + 1, `No overflow at ${width}`);
    const prior = baseline ? null : JSON.parse(await readFile(`${directory}/baseline-${width}.json`, 'utf8'));
    if (prior) {
      assert.equal(metrics.heroAlign, prior.heroAlign);
      const withoutAlignment = item => Object.fromEntries(Object.entries(item).filter(([key]) => key !== 'align'));
      assert.deepEqual(metrics.texts.map(withoutAlignment), prior.texts.map(withoutAlignment), `Preserved wording and text metrics at ${width}`);
      assert.equal(metrics.graphic.width, prior.graphic.width);
      assert.equal(metrics.graphic.height, prior.graphic.height);
      for (let i = 0; i < 2; i++) {
        assert.equal(metrics.photographs[i].photo.width, prior.photographs[i].photo.width);
        assert.equal(metrics.photographs[i].photo.height, prior.photographs[i].photo.height);
      }
    }
    if (width < 1024 && !baseline) {
      assert.ok(metrics.texts.every(item => item.align === 'left' || item.align === 'start'), `Left-aligned body text and headings at ${width}`);
      assert.ok(Math.abs(metrics.gapAbove - metrics.gapBelow) < .1, `Equal graphic spacing at ${width}: ${metrics.gapAbove} / ${metrics.gapBelow}`);
      assert.equal(metrics.gapAbove, prior.gapAbove);
      const [maharishi, tony] = metrics.photographs;
      assert.ok(maharishi.photo.bottom <= maharishi.copy.top && maharishi.copy.bottom <= tony.photo.top && tony.photo.bottom <= tony.copy.top, `Photo/text reading order at ${width}`);
    }
    await page.screenshot({ path: `${directory}/${baseline ? 'before' : 'after'}-${width}.png`, fullPage: true });
    if (baseline) await writeFile(`${directory}/baseline-${width}.json`, JSON.stringify(metrics, null, 2));
    else if (width >= 1024) {
      assert.deepEqual(metrics, Object.fromEntries(Object.entries(prior).filter(([key]) => key !== 'digest')), `Desktop geometry and styles unchanged at ${width}`);
      // Full-page screenshots vary with image rendering. Compare every computed style in
      // the fully loaded article with the four new overrides removed and restored instead.
      const desktopStyles = () => page.locator('article').evaluate(article => Array.from(article.querySelectorAll('*')).map(element => {
        const css = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return { rect: rect.toJSON(), css: Object.fromEntries(Array.from(css).map(key => [key, css.getPropertyValue(key)])) };
      }));
      const stylesWithOverrides = await desktopStyles();
      const overrides = await page.evaluate(() => {
        const removed = [];
        Array.from(document.styleSheets).forEach((sheet, sheetIndex) => {
          for (let index = sheet.cssRules.length - 1; index >= 0; index--) {
            const rule = sheet.cssRules[index];
            if (['(width<64rem)', 'not(min-width:64rem)'].includes(rule.conditionText?.replace(/\s/g, '')) && rule.cssText.includes('what-is-tm')) {
              removed.push({ sheetIndex, index, text: rule.cssText });
              sheet.deleteRule(index);
            }
          }
        });
        return removed;
      });
      assert.equal(overrides.length, 4, 'Only the four page-specific mobile/tablet overrides are removed');
      assert.deepEqual(await desktopStyles(), stylesWithOverrides, `All desktop article styles and positions unchanged at ${width}`);
      await page.screenshot({ path: `${directory}/desktop-original-${width}.png`, fullPage: true });
      await page.evaluate(overrides => {
        for (const item of [...overrides].reverse()) document.styleSheets[item.sheetIndex].insertRule(item.text, item.index);
      }, overrides);
      assert.deepEqual(await desktopStyles(), stylesWithOverrides, `Restoring smaller-screen rules leaves desktop unchanged at ${width}`);
    }
    results.push(metrics);
    console.log(`PASS ${baseline ? 'baseline' : 'verified'} ${width}px: graphic gaps ${metrics.gapAbove}px / ${metrics.gapBelow}px${!baseline && width >= 1024 ? ', all desktop styles and positions unchanged' : ''}`);
  }
  assert.deepEqual(errors, []);
  await writeFile(`${directory}/${baseline ? 'baseline' : 'verification'}-results.json`, JSON.stringify(results, null, 2));
} finally { await browser.close(); }
