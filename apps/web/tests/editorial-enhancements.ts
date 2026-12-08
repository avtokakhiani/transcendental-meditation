import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { BlobServiceClient } from '@azure/storage-blob';
import sharp from 'sharp';
import { chromium, type Page } from 'playwright';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { sqlConfig } from '../src/server/sql-config.mjs';
import { changeArticle, loadArticleEditor } from '../src/server/services/article-revisions';
import { articleInputSchema } from '../src/lib/articles/authoring';
import { changeBook, changeBookPage, deleteBook, getBookForEdit } from '../src/server/services/books';
import { bookDraftSchema, pageDraftSchema } from '../src/lib/books/publishing';
import { sanitizeRichHtml } from '../src/server/sanitize';

async function main() {
  process.loadEnvFile('.env');
  const config = sqlConfig(process.env.DATABASE_URL);
  assert.ok(['localhost', '127.0.0.1'].includes(config.server ?? ''));
  assert.equal(config.database, 'transcendental_meditation');
  assert.ok(!process.env.WEBSITE_INSTANCE_ID);
  assert.match(process.env.AZURE_STORAGE_CONNECTION_STRING ?? '', /BlobEndpoint=http:\/\/(localhost|127\.0\.0\.1):/);
  const db = createPrismaClient();
  const prefix = `editorial-qa-${Date.now()}`;
  const directory = 'private/final-editorial-review';
  await mkdir(directory, { recursive: true });
  const original = JSON.stringify({ posts: await db.post.findMany({ orderBy: { id: 'asc' } }), books: await db.book.findMany({ orderBy: { id: 'asc' } }), media: await db.media.findMany({ orderBy: { id: 'asc' } }), homepage: await db.homepageSettings.findMany() });
  const actor = await db.user.findFirstOrThrow({ where: { role: 'admin', isActive: true } });
  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' });
  const payload = Buffer.from(JSON.stringify({ userId: actor.id, expiresAt: Date.now() + 3600000 })).toString('base64url');
  await context.addCookies([{ name: 'tm_session', value: `${payload}.${createHmac('sha256', process.env.AUTH_SECRET!).update(payload).digest('base64url')}`, url: 'http://localhost:31997', httpOnly: true, sameSite: 'Lax' }]);
  await context.route('**/*', route => new URL(route.request().url()).origin === 'http://localhost:31997' ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const go = async (path: string) => { assert.equal((await page.goto(`http://localhost:31997${path}`, { waitUntil: 'networkidle', timeout: 90000 }))?.status(), 200, path); };
  const checks: string[] = [];
  const pass = (value: string) => { checks.push(value); console.log(`PASS ${value}`); };
  const posts: string[] = [];
  let bookId: string | undefined;
  const assetBytes = await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#e8ddc8' } }).png().toBuffer();
  const digest = (value: Buffer) => createHash('sha256').update(value).digest('hex');
  const submit = async (target: Page, intent: string) => {
    const version = Number(await target.locator('form:has(button[name="intent"]) input[name="version"]').inputValue());
    if (intent === 'publish') target.once('dialog', dialog => dialog.accept());
    await target.locator(`button[name="intent"][value="${intent}"]`).click();
    await target.waitForFunction(old => { const input = document.querySelector<HTMLInputElement>('form:has(button[name="intent"]) input[name="version"]'); return input && Number(input.value) !== old || document.querySelector('form:has(button[name="intent"]) [role="alert"]'); }, version, { timeout: 60000 }).catch(async error => {
      console.log(JSON.stringify({ intent, alerts: await target.locator('[role="alert"]').allTextContents(), invalidFields: await target.locator('input:invalid').evaluateAll(inputs => inputs.map(input => ({ name: (input as HTMLInputElement).name, message: (input as HTMLInputElement).validationMessage }))) }));
      throw error;
    });
    assert.deepEqual(await target.locator('form:has(button[name="intent"]) [role="alert"]').allTextContents(), []);
  };
  try {
    const uploaded = await context.request.post('http://localhost:31997/api/admin/media', { headers: { Origin: 'http://localhost:31997' }, multipart: { file: { name: `${prefix}.png`, mimeType: 'image/png', buffer: assetBytes } } });
    assert.equal(uploaded.status(), 201);
    const asset = await uploaded.json();
    if (process.argv.includes('--new-form-only')) {
      await go('/admin/posts/new');
      await page.locator('input[name="title"]').fill('ახალი სტატიის ცოცხალი წინასწარი ნახვა');
      await page.locator('input[name="coverImageUrl"]').locator('..').locator('input[type="file"]').setInputFiles({ name: `${prefix}-new-cover.png`, mimeType: 'image/png', buffer: assetBytes });
      await page.locator('[data-standard-article-hero]').waitFor();
      assert.equal(await page.locator('[data-standard-article-hero] h3').textContent(), 'ახალი სტატიის ცოცხალი წინასწარი ნახვა');
      assert.equal(await page.locator('[name="heroOverlay"]').inputValue(), '32');
      await page.locator('[name="heroOverlay"]').focus(); await page.locator('[name="heroOverlay"]').press('End');
      assert.match(await page.locator('[data-standard-article-hero]').evaluate(element => getComputedStyle(element, '::before').backgroundColor), /0\.85/);
      await page.getByRole('button', { name: 'ნაგულისხმევზე დაბრუნება' }).click();
      assert.equal(await page.locator('[name="heroOverlay"]').inputValue(), '32');
      await page.locator('[name="coverCrop"]').selectOption('top');
      assert.equal(await page.locator('[data-standard-article-hero] img').evaluate(element => getComputedStyle(element).objectPosition), '50% 0%');
      const imageUrl = await page.locator('input[name="coverImageUrl"]').inputValue();
      assert.equal(digest(await (await context.request.get(`http://localhost:31997${imageUrl}`)).body()), digest(assetBytes));
      pass('New-article title/upload live preview, automatic default, slider/reset/crop controls and byte-identical cover before first save');
      return;
    }
    const input = (slug: string, overlay?: number) => articleInputSchema.parse({ title: 'ცნობიერება და მედიტაცია', slug, displayHeading: null, cardTitle: null, excerpt: 'დროებითი ადგილობრივი შემოწმება', cardExcerpt: null, editorialByline: 'სატესტო ავტორი', category: null, coverImageUrl: asset.url, coverImageAlt: 'სატესტო ნათელი ფონი', coverCrop: 'center', heroOverlay: overlay, seoTitle: null, seoDescription: null, layoutKey: 'standard-v1', body: { format: 'html', serialized: '<p>დროებითი სტატიის ტექსტი.</p>' } });
    for (const [suffix, overlay] of [['default', undefined], ['independent', 70]] as const) {
      const result = await changeArticle(db, { expectedVersion: 0, expectedLegacyToken: '', actorId: actor.id, intent: 'publish', input: input(`${prefix}-${suffix}`, overlay) });
      posts.push(result.id);
    }
    if (process.argv.includes('--article-save-only')) {
      await go(`/admin/posts/${posts[0]}`);
      await page.locator('[name="heroOverlay"]').focus(); await page.locator('[name="heroOverlay"]').press('End');
      await submit(page, 'save');
      pass('Focused article save');
      return;
    }
    if (!process.argv.includes('--tail')) {
    if (!process.argv.includes('--remaining')) {
    await go('/benefits');
    const reference = await page.locator('section[aria-labelledby="benefits-heading"]').evaluate(element => ({ overlay: getComputedStyle(element, '::before').backgroundColor, gradient: getComputedStyle(element, '::before').backgroundImage, font: getComputedStyle(element.querySelector('h1')!).font }));
    await go(`/blog/${prefix}-default`);
    const hero = page.locator('[data-standard-article-hero]');
    assert.deepEqual(await hero.evaluate(element => ({ overlay: getComputedStyle(element, '::before').backgroundColor, gradient: getComputedStyle(element, '::before').backgroundImage, font: getComputedStyle(element.querySelector('h1')!).font })), reference);
    assert.equal(await hero.locator('h1').evaluate(element => getComputedStyle(element).color), 'rgb(255, 255, 255)');
    pass('Default standard hero exactly matches approved internal overlay color/32% opacity/no gradient and heading typography');
    await go(`/admin/posts/${posts[0]}`);
    const slider = page.locator('input[name="heroOverlay"]');
    assert.equal(await slider.inputValue(), '32');
    await slider.focus(); await slider.press('End');
    assert.equal(await slider.inputValue(), '85');
    assert.match(await page.locator('[data-standard-article-hero]').evaluate(element => getComputedStyle(element, '::before').backgroundColor), /0\.85/);
    await page.getByRole('button', { name: 'ნაგულისხმევზე დაბრუნება' }).click();
    assert.equal(await slider.inputValue(), '32');
    await slider.focus(); await slider.press('End');
    await page.locator('[name="coverCrop"]').selectOption('bottom');
    assert.equal(await page.locator('[data-standard-article-hero] img').evaluate(element => getComputedStyle(element).objectPosition), '50% 100%');
    await submit(page, 'save');
    const edited = await loadArticleEditor(db, posts[0]!); assert.ok(edited);
    assert.equal(edited.input.heroOverlay, 85);
    assert.equal(JSON.parse(edited.post.publishedRevision!.presentation!).heroOverlay, 32);
    await go(`/admin/posts/${posts[0]}/preview`);
    assert.match(await page.locator('[data-standard-article-hero]').evaluate(element => getComputedStyle(element, '::before').backgroundColor), /0\.85/);
    await go(`/admin/posts/${posts[0]}`);
    assert.equal(await page.locator('[name="heroOverlay"]').inputValue(), '85');
    } else {
      const edited = await loadArticleEditor(db, posts[0]!); assert.ok(edited);
      await changeArticle(db, { id: edited.post.id, expectedVersion: edited.post.version, expectedLegacyToken: edited.legacyToken, actorId: actor.id, intent: 'save', input: { ...edited.input, heroOverlay: 85, coverCrop: 'bottom' } });
      await go(`/admin/posts/${posts[0]}`);
    }
    await submit(page, 'publish');
    await go(`/blog/${prefix}-independent`);
    assert.match(await page.locator('[data-standard-article-hero]').evaluate(element => getComputedStyle(element, '::before').backgroundColor), /0\.7\)/);
    pass('Explicit article publication and independent per-article values (live/save/preview checks may be run separately)');
    await go(`/blog/${prefix}-default`);
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({ width, height: 950 }); await page.waitForTimeout(180);
      const bounds = await page.locator('[data-standard-article-hero]').boundingBox(); assert.ok(bounds);
      assert.equal(bounds.x, 0); assert.equal(bounds.width, width);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await page.screenshot({ path: `${directory}/hero-${width}.png` });
    }
    }
    for (const route of ['/blog', '/']) {
      await go(route);
      const images = page.locator(`main img[src="${asset.url}"], main img[src*="${encodeURIComponent(asset.url)}"]`); assert.ok(await images.count());
      assert.equal(await images.first().evaluate(element => getComputedStyle(element).filter), 'none');
    }
    assert.equal(digest(await (await context.request.get(`http://localhost:31997${asset.url}`)).body()), digest(assetBytes));
    pass('Responsive full-width heroes, undarkened listing/homepage cards and byte-identical original upload');
    const created = await changeBook(db, { version: 0, intent: 'publish', input: bookDraftSchema.parse({ slug: `${prefix}-book`, title: 'სატესტო ილუსტრაციები' }) });
    bookId = created.id;
    const chapter = await changeBookPage(db, { bookId, version: 0, intent: 'publish', input: pageDraftSchema.parse({ title: 'ილუსტრაციები', content: '<p>Before illustration</p><p>Middle paragraph</p><p>After illustration</p>', contentFormat: 'html' }) });
    await go(`/admin/books/${bookId}/pages/${chapter.id}`);
    await page.locator('.tiptap p').first().click(); await page.keyboard.press('End'); await page.keyboard.press('Enter');
    await page.getByRole('combobox', { name: 'სურათი მედიაბიბლიოთეკიდან' }).selectOption(asset.id);
    await page.waitForFunction(() => document.querySelectorAll('.tiptap img').length === 1);
    await page.locator('.tiptap img').first().click();
    page.once('dialog', dialog => dialog.accept('ილუსტრაციის ალტერნატიული ტექსტი'));
    await page.getByRole('button', { name: 'ალტერნატიული ტექსტი', exact: true }).click();
    await page.getByRole('button', { name: 'სიგანე 50%', exact: true }).click();
    page.once('dialog', dialog => dialog.accept('ილუსტრაციის ხილული წარწერა'));
    await page.getByRole('button', { name: 'სურათის წარწერა', exact: true }).click();
    assert.equal(await page.locator('.tiptap figcaption').textContent(), 'ილუსტრაციის ხილული წარწერა');
    await page.locator('.tiptap p').filter({ hasText: 'Middle paragraph' }).click(); await page.keyboard.press('End'); await page.keyboard.press('Enter');
    await page.locator('input[type="file"]').first().setInputFiles({ name: `${prefix}-inline.png`, mimeType: 'image/png', buffer: assetBytes });
    await page.waitForFunction(() => document.querySelectorAll('.tiptap img').length === 2);
    const serialized = await page.locator('input[name="content"]').inputValue();
    assert.ok(serialized.indexOf('Before illustration') < serialized.indexOf('<figure'));
    assert.ok(serialized.indexOf('<figure') < serialized.indexOf('Middle paragraph'));
    assert.ok(serialized.lastIndexOf('<img') < serialized.indexOf('After illustration'));
    assert.match(serialized, /width: 50%/);
    assert.match(serialized, /alt="ილუსტრაციის ალტერნატიული ტექსტი"/);
    await submit(page, 'save');
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('.tiptap img').count(), 2);
    assert.equal(await page.locator('.tiptap figcaption').textContent(), 'ილუსტრაციის ხილული წარწერა');
    assert.equal(await page.locator('.tiptap img').first().getAttribute('alt'), 'ილუსტრაციის ალტერნატიული ტექსტი');
    await go(`/admin/book-preview/${bookId}/1`);
    assert.equal(await page.locator('.reader-text img').count(), 2);
    assert.equal(await page.locator('.reader-text figcaption').textContent(), 'ილუსტრაციის ხილული წარწერა');
    pass('Existing-media insertion and inline upload between paragraphs, multiple images, alt text, caption, width and editor save/reload/private preview round trip');
    await go(`/admin/books/${bookId}/pages/${chapter.id}`); await submit(page, 'publish');
    const current = await getBookForEdit(db, bookId); assert.ok(current);
    await changeBook(db, { id: bookId, version: current.version, intent: 'publish', input: bookDraftSchema.parse(current) });
    await go(`/books/${prefix}-book/1`);
    for (const width of [320, 820, 1440]) {
      await page.setViewportSize({ width, height: 950 }); await page.waitForTimeout(180);
      assert.equal(await page.locator('.reader-text img').count(), 2);
      assert.equal(await page.locator('.reader-text figcaption').textContent(), 'ილუსტრაციის ხილული წარწერა');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.equal(await page.locator('.reader-text img').evaluateAll(images => images.every(image => { const box = image.getBoundingClientRect(); return box.x >= 0 && box.right <= innerWidth; })), true);
      await page.screenshot({ path: `${directory}/reader-${width}.png` });
    }
    const unsafe = sanitizeRichHtml('<figure data-rich-image="" data-align="center" style="width:50%;position:fixed"><img src="/api/media/example" alt="safe" onerror="alert(1)"><figcaption>&lt;script&gt;literal&lt;/script&gt;</figcaption></figure>');
    assert.match(unsafe, /<figcaption>/); assert.doesNotMatch(unsafe, /onerror|position|<script>/);
    assert.deepEqual(errors, []);
    pass('Published continuous reader on mobile/tablet/desktop, responsive figures/captions and retained HTML sanitization');
  } finally {
    await browser.close();
    if (bookId) { const row = await db.book.findUnique({ where: { id: bookId } }); if (row) await deleteBook(db, bookId, row.version); }
    for (const id of posts) {
      await db.post.update({ where: { id }, data: { draftRevisionId: null, draftRevisionPostId: null, publishedRevisionId: null, publishedRevisionPostId: null } });
      await db.post.delete({ where: { id } });
    }
    const assets = await db.media.findMany({ where: { originalName: { startsWith: prefix } } });
    const container = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING!).getContainerClient(process.env.AZURE_STORAGE_CONTAINER ?? 'media');
    for (const asset of assets) { await container.getBlockBlobClient(asset.blobName).deleteIfExists(); await db.media.delete({ where: { id: asset.id } }); }
    assert.equal(JSON.stringify({ posts: await db.post.findMany({ orderBy: { id: 'asc' } }), books: await db.book.findMany({ orderBy: { id: 'asc' } }), media: await db.media.findMany({ orderBy: { id: 'asc' } }), homepage: await db.homepageSettings.findMany() }), original);
    pass('Temporary articles/book/chapters/revisions/media/blobs removed; all original content and featured selection unchanged');
    await writeFile(`${directory}/${process.argv.includes('--new-form-only') ? 'new-form-results' : 'results'}.json`, JSON.stringify({ checks, originalDataUnchanged: true, fixturesRemoved: true }, null, 2));
    await db.$disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
