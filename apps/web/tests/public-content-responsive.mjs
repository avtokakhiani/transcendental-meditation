/* global console, document, getComputedStyle, innerWidth, scrollTo, URL */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { chromium } from 'playwright';

const baseline = process.argv.includes('--baseline');
const directory = 'private/public-content-responsive';
await mkdir(directory, { recursive: true });
const paths = ['/benefits', '/stress-and-anxiety', '/health', '/brain-function', '/relationships', '/peace', '/about', '/how-to-learn', '/organizaciebitvis', '/blog/meditatsia-stresis-shesamtsireblad', '/blog/gulis-janmrteloba-da-meditatsia', '/blog/meditatsia-uketesi-dzilistvis'];
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' });
await context.route('**/*', route => new URL(route.request().url()).origin === 'http://localhost:31997' && ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort());
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

async function snapshot() {
  return page.locator('main').evaluate(main => {
    const box = element => { const rect = element.getBoundingClientRect(); return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }; };
    const nodes = Array.from(main.querySelectorAll('*'));
    const graphics = Array.from(main.querySelectorAll('[class*="research-layout-module"][class*="__layout"], [class*="article-layout-module"][class*="__research"]')).map(layout => {
      const figure = layout.querySelector(':scope > figure');
      const copy = Array.from(layout.children).find(child => child !== figure);
      if (!figure || !copy) return null;
      const after = layout.parentElement.matches('section') ? layout.parentElement.nextElementSibling : layout.nextElementSibling;
      const nextCopy = after?.matches('section[class*="research-layout-module"]') ? after.querySelector(':scope > div > div') : after?.matches('[class*="article-layout-module"][class*="__text"], [class*="article-layout-module"][class*="__research"]') ? after : null;
      return { above: figure.getBoundingClientRect().top - copy.getBoundingClientRect().bottom, below: nextCopy ? nextCopy.getBoundingClientRect().top - figure.getBoundingClientRect().bottom : null, width: figure.getBoundingClientRect().width, height: figure.getBoundingClientRect().height };
    }).filter(Boolean);
    return { width: innerWidth, nodes: nodes.map(element => {
      const css = getComputedStyle(element);
      return { tag: element.tagName, text: element.childElementCount ? '' : element.textContent, rect: box(element), font: css.font, lineHeight: css.lineHeight, letterSpacing: css.letterSpacing, padding: css.padding, marginTop: css.marginTop, marginBottom: css.marginBottom, align: css.textAlign, display: css.display, color: css.color, background: css.backgroundImage, objectFit: css.objectFit, objectPosition: css.objectPosition };
    }), graphics };
  });
}

try {
  for (const path of process.argv.includes('--carousel-boundaries') ? paths.filter(path => ['/stress-and-anxiety', '/health', '/brain-function', '/relationships', '/peace'].includes(path)) : paths) {
    assert.equal((await page.goto(`http://localhost:31997${path}`, { waitUntil: 'networkidle', timeout: 60000 })).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    const key = path.replaceAll('/', '_');
    for (const width of [390, 820, 1024, 1440]) {
      await page.setViewportSize({ width, height: 950 });
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(180);
      const current = await snapshot();
      if (baseline) await writeFile(`${directory}/${key}-${width}.json`, JSON.stringify(current));
      else {
        const previous = JSON.parse(await readFile(`${directory}/${key}-${width}.json`, 'utf8'));
        if (width >= 1024) assert.deepEqual(current, previous, `Unchanged desktop: ${path} ${width}`);
        else {
          assert.deepEqual(current.nodes.map(({ tag, text, font, lineHeight, letterSpacing, color, background, objectFit, objectPosition }) => ({ tag, text, font, lineHeight, letterSpacing, color, background, objectFit, objectPosition })), previous.nodes.map(({ tag, text, font, lineHeight, letterSpacing, color, background, objectFit, objectPosition }) => ({ tag, text, font, lineHeight, letterSpacing, color, background, objectFit, objectPosition })), `Preserved content and typography: ${path}`);
          for (let i = 0; i < current.graphics.length; i++) {
            const graphic = current.graphics[i];
            assert.equal(graphic.width, previous.graphics[i].width);
            assert.equal(graphic.height, previous.graphics[i].height);
            assert.ok(Math.abs(graphic.above - 32) < .15, `Above graphic: ${path} ${width} ${JSON.stringify(graphic)}`);
            if (graphic.below !== null) assert.ok(Math.abs(graphic.below - 32) < .15, `Below graphic: ${path} ${width} ${JSON.stringify(graphic)}`);
          }
          const centeredBody = await page.locator('main').evaluate(main => Array.from(main.querySelectorAll('p, h2, h3')).filter(element => {
            if (getComputedStyle(element).textAlign !== 'center') return false;
            return element.closest('[class*="__researchHeading"], [class*="__researchDescription"], [class*="__featureIntro"], [class*="__featureHeading"], [class*="__featureDescription"], [class*="__introductionCopy"], [class*="how-to-learn-module"][class*="__introduction"], [class*="how-to-learn-module"][class*="__sectionHeading"], [class*="__wellbeing"]');
          }).map(element => element.textContent));
          assert.deepEqual(centeredBody, [], `Long-form alignment: ${path} ${width}`);
          const carouselGaps = await page.locator('main').evaluate(main => Array.from(main.querySelectorAll('section[class*="research-layout-module"][class*="__section"]')).flatMap(section => {
            const next = section.nextElementSibling;
            if (!next?.matches('section[aria-labelledby$="-research-carousel-heading"]')) return [];
            return [next.querySelector('h2').getBoundingClientRect().top - section.querySelector('figure').getBoundingClientRect().bottom];
          }));
          for (const gap of carouselGaps) assert.ok(Math.abs(gap - 32) < .15, `Graphic to next section heading ${path}: ${gap}`);
        }
      }
    }
    console.log(`PASS ${baseline ? 'baseline' : 'verified'} ${path}`);
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
