/* global console, document, getComputedStyle, scrollTo, requestAnimationFrame */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { chromium } from 'playwright';

// Browser-only fixtures use the existing renderer's DOM shapes and loaded CSS modules.
// They never create, save or publish database content.
const baseline = process.argv.includes('--baseline');
const directory = 'private/public-content-responsive';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' });
try {
  await page.goto('http://localhost:31997/blog/meditatsia-stresis-shesamtsireblad', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    const css = Array.from(document.styleSheets).flatMap(sheet => Array.from(sheet.cssRules).map(rule => rule.cssText)).join('\n');
    const name = (module, key) => {
      const match = css.match(new RegExp(`\\.(${module}-module__[\\w-]+__${key})(?![\\w-])`));
      if (!match) throw new Error(`Missing existing CSS: ${module}.${key}`);
      return match[1];
    };
    const article = key => name('article-layout', key);
    const doc = key => name('document-renderer', key);
    const prose = content => `<div class="prose prose-tm rich-content ${article('prose')}">${content}</div>`;
    const text = (id, content) => `<div id="${id}" class="${article('text')} ${article('copy')} ${article('sectionGap')}">${prose(content)}</div>`;
    const image = id => `<img id="${id}" src="/images/tm-middle-east-peace-chart-en.svg" alt="Local rendering fixture" width="400" height="240">`;
    document.querySelector('main').style.display = 'none';
    const fixture = document.createElement('div');
    fixture.id = 'fixture-root';
    fixture.innerHTML = `<div class="${article('content')}">
      ${text('rich', `<h2 style="text-align:center">Heading</h2><p id="before-inline" style="text-align:center">Preceding paragraph.</p>${image('inline').replace('<img ', '<img data-align="center" style="width:50%" ')}<h2 id="after-inline" style="text-align:center">Following heading</h2><p id="before-markdown">Preceding Markdown paragraph.</p><p id="markdown-image">${image('markdown')}</p><h3 id="after-markdown">Following Markdown heading</h3><div data-panel="info"><p style="text-align:center">Dedicated panel</p></div><table><tbody><tr><td><p style="text-align:center">Table cell</p></td></tr></tbody></table>`)}
      <div class="${doc('prose')}">
        ${text('before-figure', '<h2>Structured heading</h2><p>Structured prose.</p>')}
        <figure id="structured-figure" class="${doc('figure')}" style="width:60%">${image('structured-image')}<figcaption style="text-align:center" class="${doc('caption')}">Caption stays centered</figcaption></figure>
        ${text('after-figure', '<h2>After structured figure</h2><p>More prose.</p>')}
        <section id="research" class="${doc('research')}">${prose('<h2>Research</h2><p>Research explanation.</p>')}<figure id="research-figure" class="${doc('figure')}">${image('research-image')}<figcaption class="${doc('caption')}" style="text-align:center">Research caption</figcaption></figure></section>
        ${text('after-research', '<h2>After research</h2><p>Final prose.</p>')}
      </div>
    </div>`;
    document.body.append(fixture);
  });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all(Array.from(document.querySelectorAll('#fixture-root img')).map(image => image.decode().catch(() => {}))); });
  for (const width of process.argv.includes('--references-only') ? [] : [390, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.waitForTimeout(180);
    await page.evaluate(() => scrollTo(0, 0));
    const metrics = await page.locator('#fixture-root').evaluate(main => {
      const box = id => document.getElementById(id).getBoundingClientRect();
      const gap = (before, after) => box(after).top - box(before).bottom;
      return { gaps: [gap('before-inline', 'inline'), gap('inline', 'after-inline'), gap('before-markdown', 'markdown'), gap('markdown', 'after-markdown'), gap('before-figure', 'structured-figure'), gap('structured-figure', 'after-figure'), gap('research', 'after-research')], researchInnerGap: document.querySelector('#research-figure').getBoundingClientRect().top - document.querySelector('#research > div').getBoundingClientRect().bottom,
        elements: Array.from(main.querySelectorAll('*')).map(element => { const css = getComputedStyle(element), rect = element.getBoundingClientRect(); return { tag: element.tagName, width: rect.width, height: rect.height, x: rect.x, y: rect.y, align: css.textAlign, font: css.font, padding: css.padding, margin: css.margin, color: css.color }; }) };
    });
    if (baseline) await writeFile(`${directory}/fixture-${width}.json`, JSON.stringify(metrics));
    else {
      const previous = JSON.parse(await readFile(`${directory}/fixture-${width}.json`, 'utf8'));
      if (width >= 1024) assert.deepEqual(metrics, previous, `Unchanged desktop fixtures ${width}`);
      else {
        for (const gap of [...metrics.gaps, metrics.researchInnerGap]) assert.ok(Math.abs(gap - 32) < .15, `32px actual graphic spacing ${width}: ${JSON.stringify(metrics.gaps)}, research ${metrics.researchInnerGap}`);
        assert.equal(await page.locator('#before-inline').evaluate(element => getComputedStyle(element).textAlign), 'left');
        assert.equal(await page.locator('figcaption').first().evaluate(element => getComputedStyle(element).textAlign), 'center');
        assert.equal(await page.locator('[data-panel] p').evaluate(element => getComputedStyle(element).textAlign), 'center');
        assert.equal(await page.locator('td p').evaluate(element => getComputedStyle(element).textAlign), 'center');
        for (let i = 0; i < metrics.elements.length; i++) if (metrics.elements[i].tag === 'IMG') { assert.equal(metrics.elements[i].width, previous.elements[i].width); assert.equal(metrics.elements[i].height, previous.elements[i].height); }
      }
    }
    console.log(`PASS ${baseline ? 'baseline' : 'verified'} inline, Markdown, structured figure/caption and research fixture at ${width}px`);
  }
  if (!baseline) {
    await page.setViewportSize({ width: 390, height: 950 });
    await page.waitForTimeout(180);
    for (const sourceId of ['structured-figure', 'research']) {
      const result = await page.evaluate(async sourceId => {
        const prose = document.getElementById('research').parentElement;
        const terminal = document.getElementById(sourceId).cloneNode(true);
        terminal.removeAttribute('id');
        terminal.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
        const references = document.createElement('section');
        const css = Array.from(document.styleSheets).flatMap(sheet => Array.from(sheet.cssRules).map(rule => rule.cssText)).join('\n');
        references.className = css.match(/\.(document-renderer-module__[\w-]+__references)(?![\w-])/)[1];
        references.innerHTML = '<h2>Sources</h2><ol><li>Local fixture</li></ol>';
        prose.append(terminal);
        prose.parentElement.after(references);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const graphic = terminal.matches('figure') ? terminal : terminal.querySelector('figure');
        const gap = references.getBoundingClientRect().top - graphic.getBoundingClientRect().bottom;
        const result = { gap, content: prose.parentElement.className, prose: prose.className, figure: terminal.className, references: references.className, padding: getComputedStyle(prose.parentElement).paddingBottom, margin: getComputedStyle(terminal).marginBottom, referenceMargin: getComputedStyle(references).marginTop };
        terminal.remove(); references.remove();
        return result;
      }, sourceId);
      assert.ok(Math.abs(result.gap - 32) < .15, `Terminal ${sourceId} to references: ${JSON.stringify(result)}`);
    }
    console.log('PASS terminal figure/research to sources spacing without compounded article padding');
  }
} finally { await browser.close(); }
