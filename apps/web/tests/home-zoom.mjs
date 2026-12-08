/* global console, document, innerWidth, devicePixelRatio, chrome */
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readdir } from 'node:fs/promises';
import process from 'node:process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

// An isolated temporary extension calls the browser's own tabs.setZoom API.
// DPR and viewport assertions distinguish real browser zoom from CSS/pinch scaling.
const directory = await mkdtemp(join(tmpdir(), 'learntm-home-zoom-'));
const extension = join(directory, 'extension');
const results = [];
let context;
try {
  await mkdir(extension);
  await writeFile(join(extension, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'Local responsive verification', version: '1.0', permissions: ['tabs'], host_permissions: ['http://localhost:31997/*'], background: { service_worker: 'worker.js' } }));
  await writeFile(join(extension, 'worker.js'), 'chrome.runtime.onInstalled.addListener(() => {});');
  const browserCache = join(process.env.LOCALAPPDATA, 'ms-playwright');
  const installed = (await readdir(browserCache)).filter(name => /^chromium-\d+$/.test(name)).sort().at(-1);
  assert.ok(installed, 'Reuse the already installed Chromium; no browser download is needed.');
  context = await chromium.launchPersistentContext(join(directory, 'profile'), { executablePath: join(browserCache, installed, 'chrome-win64', 'chrome.exe'), headless: true, viewport: null, args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`, '--window-size=1440,1000'], reducedMotion: 'reduce' });
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
  const page = await context.newPage();
  await page.goto('http://localhost:31997', { waitUntil: 'networkidle', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  let baseWidth;
  for (const zoom of [1, 1.1, 1.25, 2]) {
    const applied = await worker.evaluate(async zoom => {
      const [tab] = await chrome.tabs.query({ url: 'http://localhost:31997/*' });
      await chrome.tabs.setZoom(tab.id, zoom);
      return chrome.tabs.getZoom(tab.id);
    }, zoom);
    assert.equal(applied, zoom);
    await page.waitForTimeout(500);
    const metrics = await page.evaluate(() => ({ width: innerWidth, dpr: devicePixelRatio, scroll: document.documentElement.scrollWidth, words: Array.from(document.querySelectorAll('#hero-heading span')).map(span => { const range = document.createRange(); range.selectNodeContents(span); return Array.from(range.getClientRects()).map(rect => ({ right: rect.right })); }) }));
    assert.ok(Math.abs(metrics.dpr - zoom) < .02, `Browser applied ${Math.round(zoom * 100)}% zoom: ${JSON.stringify(metrics)}`);
    if (zoom === 1) baseWidth = metrics.width;
    assert.ok(Math.abs(metrics.width - baseWidth / zoom) <= 2, `Zoom viewport: ${JSON.stringify(metrics)}`);
    assert.ok(metrics.scroll <= metrics.width + 1, `No overflow at ${zoom * 100}%`);
    for (const word of metrics.words) { assert.equal(word.length, 1); assert.ok(word[0].right <= metrics.width + 1); }
    assert.equal(await page.getByRole('navigation', { name: 'მთავარი ნავიგაცია', exact: true }).isVisible(), metrics.width >= 1240);
    if (metrics.width < 1240) {
      await page.locator('#site-mobile-menu-trigger').click();
      await page.getByRole('dialog', { name: 'მენიუ', exact: true }).getByRole('button', { name: 'რატომ TM?' }).click();
      assert.ok(await page.getByRole('link', { name: 'შფოთვის შემცირება', exact: true }).isVisible());
      await page.keyboard.press('Escape');
    }
    await page.screenshot({ path: `private/home-responsive-review/zoom-${Math.round(zoom * 100)}.png` });
    results.push({ zoom, ...metrics });
    console.log(`PASS actual browser zoom ${Math.round(zoom * 100)}%: CSS viewport ${metrics.width}px, DPR ${metrics.dpr}`);
  }
  await writeFile('private/home-responsive-review/zoom-results.json', JSON.stringify(results, null, 2));
} finally {
  await context?.close();
  assert.ok(resolve(directory).startsWith(resolve(join(tmpdir(), 'learntm-home-zoom-'))));
  await rm(directory, { recursive: true, force: true });
}
