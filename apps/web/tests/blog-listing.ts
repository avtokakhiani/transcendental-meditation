import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import type { PrismaClient } from '../src/generated/prisma/client';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { sqlConfig } from '../src/server/sql-config.mjs';
import { listPublishedArticlePage, listPublishedArticles } from '../src/server/services/published-articles';
import { articlePageHref, articlePageNumber, articlePageLinks } from '../src/lib/articles/pagination';

async function main() {
  process.loadEnvFile('.env');
  const config = sqlConfig(process.env.DATABASE_URL);
  assert.ok(['localhost', '127.0.0.1'].includes(config.server ?? ''));
  assert.equal(config.database, 'transcendental_meditation');
  assert.ok(!process.env.WEBSITE_INSTANCE_ID);
  const db = createPrismaClient();
  const prefix = `blog-list-qa-${Date.now()}`;
  const base = 'http://localhost:31997';
  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' });
  await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const original = await db.post.findMany({ orderBy: { id: 'asc' } });
  const baseline = await listPublishedArticles(db);
  const navigationOnly = process.argv.includes('--navigation');
  const mobile = navigationOnly || process.argv.includes('--mobile');
  const remaining = mobile || process.argv.includes('--remaining');
  const fixtureIds: string[] = [];
  const checks: string[] = [];
  let sequence = 0;
  const pass = (message: string) => { checks.push(message); console.log(`PASS ${message}`); };
  await mkdir('private/blog-listing-review', { recursive: true });

  async function fixture(status = 'published', future = false, kind = 'article') {
    const number = ++sequence;
    const now = new Date();
    const post = await db.post.create({ data: { slug: `${prefix}-${number}`, title: `სატესტო სტატია ${number}`, content: '', kind } });
    fixtureIds.push(post.id);
    const revision = await db.postRevision.create({ data: {
      postId: post.id, number: 1, sourceHash: createHash('sha256').update(post.id).digest('hex'), sourceUpdatedAt: now,
      title: `სატესტო სტატია ${number} — მედიტაცია და ყოველდღიური გამოცდილება`,
      excerpt: 'ეს არის დროებითი სატესტო აღწერა, რომელიც ამოწმებს სტატიის სრულ სათაურს, ფოტოსა და აღწერის სწორ განლაგებას სხვადასხვა ეკრანზე. '.repeat(5).slice(0, 480),
      editorialByline: 'სატესტო ავტორი', category: 'სატესტო', readingMinutes: 4,
      coverImageUrl: '/images/peace-hero-yellow-blossoms.png', coverImageAlt: 'ყვითელი ყვავილები',
      content: '<p>დროებითი სატესტო შინაარსი.</p>', contentFormat: 'html', presentation: JSON.stringify({ version: 1 }),
    } });
    await db.post.update({ where: { id: post.id }, data: { status,
      publishedAt: new Date(now.getTime() + (future ? 86_400_000 : -number * 60_000)),
      publishedRevisionId: revision.id, publishedRevisionPostId: post.id } });
  }
  async function total(count: number) {
    while ((await listPublishedArticles(db)).length < count) await fixture();
    assert.equal((await listPublishedArticles(db)).length, count);
  }
  const list = () => page.locator('#blog-article-list > li');
  const navigation = () => page.getByRole('navigation', { name: 'სტატიების გვერდები' });
  const loadMore = () => page.getByRole('button', { name: 'მეტი სტატიის ჩვენება', exact: true });
  async function open(url = '/blog') {
    assert.equal((await page.goto(`${base}${url}`, { waitUntil: 'networkidle' }))?.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
  }
  async function canonical(path: string) {
    await page.waitForSelector('link[rel="canonical"]', { state: 'attached' });
    const url = new URL((await page.locator('link[rel="canonical"]').getAttribute('href'))!, base);
    assert.equal(url.pathname + url.search, path);
  }

  try {
    assert.ok(baseline.length <= 10, 'Use additive fixtures only; do not alter existing articles');
    assert.equal(articlePageNumber('0'), 1);
    assert.equal(articlePageNumber('NaN'), 1);
    assert.equal(articlePageNumber('99999999999999999999'), 1);
    assert.equal(articlePageHref(1), '/blog');
    assert.deepEqual(articlePageLinks(5, 10), [1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
    await fixture('draft');
    await fixture('published', true);
    await fixture('published', false, 'evergreen');
    if (!remaining) {
    await total(10);
    assert.equal((await listPublishedArticlePage(db)).total, 10);
    await open();
    assert.equal(await list().count(), 10);
    assert.equal(await navigation().count(), 0);
    await canonical('/blog');
    await page.setViewportSize({ width: 390, height: 950 });
    assert.equal(await loadMore().count(), 0);
    pass('10 eligible articles: no pagination; draft, future and evergreen records excluded');

    await total(11);
    await page.setViewportSize({ width: 1440, height: 950 });
    await open();
    assert.equal(await list().count(), 10);
    assert.ok(await navigation().isVisible());
    await navigation().getByRole('link', { name: 'შემდეგი გვერდი', exact: true }).click();
    await page.waitForURL('**/blog?page=2');
    await page.waitForFunction(() => document.querySelectorAll('#blog-article-list > li').length === 1);
    await canonical('/blog?page=2');
    assert.equal(await navigation().locator('[aria-current="page"]').textContent(), '2');
    await page.goBack();
    await page.waitForURL(`${base}/blog`);
    await page.waitForFunction(() => document.querySelectorAll('#blog-article-list > li').length === 10);
    await page.goForward();
    await page.waitForURL('**/blog?page=2');
    await page.waitForFunction(() => document.querySelectorAll('#blog-article-list > li').length === 1);
    await page.setViewportSize({ width: 390, height: 950 });
    await open();
    await loadMore().click();
    await page.waitForFunction(() => document.querySelectorAll('#blog-article-list > li').length === 11);
    assert.equal(await loadMore().count(), 0);
    pass('11 articles: numbered second page, canonical URLs, Back/Forward and final mobile batch of one');
    }

    await total(23);
    const expected = (await listPublishedArticles(db)).map(article => `/blog/${article.slug}`);
    if (!remaining) {
    const calls: { take?: number; skip?: number }[] = [];
    const tracked = db.$extends({ query: { post: { findMany({ args, query }) { calls.push(args); return query(args); } } } }) as unknown as PrismaClient;
    const batches = await Promise.all([1, 2, 3].map(number => listPublishedArticlePage(tracked, number)));
    assert.deepEqual(batches.map(batch => batch.items.length), [10, 10, 3]);
    assert.deepEqual(batches.flatMap(batch => batch.items.map(article => `/blog/${article.slug}`)), expected);
    assert.ok(calls.every(call => call.take === 10));
    assert.deepEqual(calls.map(call => call.skip).sort((a, b) => a! - b!), [0, 10, 20]);
    pass('23 articles: bounded database take/skip, stable newest-first ordering and complete 10/10/3 batches');
    }

    if (!mobile) {
    await open();
    for (const width of [320, 390, 640, 768, 820, 1024, 1440]) {
      await page.setViewportSize({ width, height: 950 });
      await page.waitForTimeout(150);
      const metrics = await page.locator('#blog-article-list > li').first().evaluate(item => {
        const row = item.querySelector('a')!, image = item.querySelector('[class*="__thumbnail"]')!, copy = item.querySelector('[class*="__copy"]')!;
        const description = item.querySelector('[class*="__description"]')!, title = item.querySelector('h3')!;
        const [rowBox, imageBox, copyBox] = [row, image, copy].map(element => element.getBoundingClientRect());
        return { image: { x: imageBox!.x, y: imageBox!.y, width: imageBox!.width, height: imageBox!.height }, copy: { x: copyBox!.x, y: copyBox!.y },
          rowWidth: rowBox!.width, descriptionHeight: description.getBoundingClientRect().height, lineHeight: parseFloat(getComputedStyle(description).lineHeight),
          clamp: getComputedStyle(description).webkitLineClamp, gap: rowBox!.top - document.querySelector('[aria-labelledby="articles-heading"]')!.getBoundingClientRect().bottom,
          titleOverflow: title.scrollHeight > title.clientHeight + 1, pageWidth: document.documentElement.scrollWidth };
      });
      assert.ok(metrics.pageWidth <= width);
      assert.ok(!metrics.titleOverflow);
      if (width < 768) {
        assert.ok(metrics.copy.y >= metrics.image.y + metrics.image.height);
        assert.ok(Math.abs(metrics.image.width / metrics.image.height - 16 / 9) < .01);
        assert.ok(Math.abs(metrics.image.width - metrics.rowWidth) < 1);
      } else { assert.ok(metrics.image.x > metrics.copy.x); assert.equal(Math.round(metrics.image.width), width < 1024 ? 200 : 240); }
      if (width < 1024) { assert.equal(metrics.clamp, '3'); assert.ok(metrics.descriptionHeight <= metrics.lineHeight * 3 + 1); assert.ok(Math.abs(metrics.gap - 32) < 1); }
      assert.equal(await navigation().isVisible(), width >= 640);
      assert.equal(await loadMore().isVisible(), width < 640);
      if ([390, 820, 1440].includes(width)) {
        await page.locator('section[aria-label="სტატიები"]').evaluate(s => scrollTo(0, s.getBoundingClientRect().top + scrollY - 100));
        await page.screenshot({ path: `private/blog-listing-review/listing-${width}.png` });
      }
    }
    pass('Mobile/tablet/desktop: full-width 16:9 stacking below 768px, preserved desktop layout, three-line responsive descriptions and 32px hero gap');
    }

    if (!navigationOnly) {
    await page.setViewportSize({ width: 390, height: 950 });
    await open();
    let pageTwoRequests = 0;
    let failOnce = true;
    await context.route('**/api/articles?page=2', async route => {
      pageTwoRequests++;
      if (failOnce) { failOnce = false; await route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }); }
      else { await new Promise(resolve => setTimeout(resolve, 200)); await route.continue(); }
    });
    await loadMore().click();
    await page.locator('section[aria-label="სტატიები"]').getByRole('alert').waitFor();
    assert.equal(await list().count(), 10);
    assert.ok(await loadMore().isEnabled());
    const y = await page.evaluate(() => scrollY);
    await loadMore().evaluate(button => { (button as HTMLButtonElement).click(); (button as HTMLButtonElement).click(); });
    assert.ok(await page.getByRole('button', { name: 'იტვირთება…' }).isDisabled());
    await page.waitForFunction(() => document.querySelectorAll('#blog-article-list > li').length === 20);
    assert.equal(pageTwoRequests, 2, 'One failed request and one successful request; repeated activation is ignored');
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - y) <= 2);
    assert.deepEqual(await list().locator('a').evaluateAll(links => links.map(link => link.getAttribute('href'))), expected.slice(0, 20));
    pass('Mobile Load More: loading announcement, retry, duplicate-request protection, append ordering and unchanged scroll position');

    const link = list().nth(15).locator('a');
    await link.evaluate(a => scrollTo(0, a.getBoundingClientRect().top + scrollY - 110));
    await link.click();
    await page.waitForURL(url => url.pathname !== '/blog');
    const saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem('blog-reading-position:1')!));
    await page.goBack();
    await page.waitForURL(`${base}/blog`);
    await page.waitForFunction(() => document.querySelectorAll('#blog-article-list > li').length === 20 && document.querySelector('#blog-article-list')?.getAttribute('aria-busy') === 'false');
    await page.waitForTimeout(300);
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - saved.y) <= 4);
    await loadMore().click();
    await page.waitForFunction(() => document.querySelectorAll('#blog-article-list > li').length === 23);
    assert.equal(await loadMore().count(), 0);
    assert.deepEqual(await list().locator('a').evaluateAll(links => links.map(link => link.getAttribute('href'))), expected);
    pass('Article Back navigation restores loaded batches and reading position; final batch completes all 23 articles without duplicates');
    }

    await page.setViewportSize({ width: 390, height: 950 });
    await open('/blog?page=2');
    assert.equal(await list().count(), 10);
    await canonical('/blog?page=2');
    await loadMore().click();
    await page.waitForFunction(() => document.querySelectorAll('#blog-article-list > li').length === 13);
    await page.setViewportSize({ width: 1440, height: 950 });
    assert.equal(await list().filter({ visible: true }).count(), 10);
    const active = navigation().locator('[aria-current="page"]');
    await page.keyboard.press('Tab');
    await active.focus();
    assert.notEqual(await active.evaluate(a => getComputedStyle(a).outlineStyle), 'none');
    assert.deepEqual(errors, []);
    pass('Direct mobile paginated URLs, desktop page-size preservation after resizing, active page and visible keyboard focus');
  } finally {
    await browser.close();
    await db.post.updateMany({ where: { id: { in: fixtureIds }, slug: { startsWith: prefix } }, data: { publishedRevisionId: null, publishedRevisionPostId: null, draftRevisionId: null, draftRevisionPostId: null } });
    await db.post.deleteMany({ where: { id: { in: fixtureIds }, slug: { startsWith: prefix } } });
    assert.equal(await db.post.count({ where: { slug: { startsWith: prefix } } }), 0);
    assert.deepEqual(await db.post.findMany({ orderBy: { id: 'asc' } }), original);
    assert.equal((await listPublishedArticles(db)).length, baseline.length);
    pass('All temporary posts/revisions removed; existing posts, media and publication state unchanged');
    await writeFile('private/blog-listing-review/results.json', JSON.stringify({ checks, fixtureCount: fixtureIds.length }, null, 2));
    await db.$disconnect();
  }
}

void main();
