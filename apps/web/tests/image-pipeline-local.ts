import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { mkdir, readFile, writeFile, rm, rmdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { BlobServiceClient } from '@azure/storage-blob';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { sqlConfig } from '../src/server/sql-config.mjs';

const base = 'http://localhost:31997';
const hash = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex');
async function main() {
  process.loadEnvFile('.env');
  const cfg = sqlConfig(process.env.DATABASE_URL);
  assert(['localhost', '127.0.0.1'].includes(cfg.server ?? '') && !process.env.WEBSITE_INSTANCE_ID);
  assert.match(process.env.AZURE_STORAGE_CONNECTION_STRING ?? '', /BlobEndpoint=http:\/\/(localhost|127\.0\.0\.1):/);
  const db = createPrismaClient();
  const before: Record<string, { count: number; sha256: string }> = {};
  for (const table of ['books', 'book_pages', 'book_revisions', 'book_page_revisions', 'posts', 'post_revisions', 'media', 'homepage_settings']) {
    const rows = await db.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM dbo.[${table}]`);
    if (table === 'media') for (const row of rows) { delete row.imageManifest; delete row.imageState; }
    before[table] = { count: rows.length, sha256: hash(Buffer.from(JSON.stringify(rows.map(row => JSON.stringify(row)).sort()))) };
  }
  const container = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING!).getContainerClient(process.env.AZURE_STORAGE_CONTAINER || 'media');
  const ids: string[] = [], blobs: string[] = [];
  await mkdir('private/image-pipeline', { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  let ownsFixture = false;
  try {
    // A temporary dev-only page exercises real shared components without editing published content.
    await mkdir('src/app/image-review-fixture'); ownsFixture = true;
    await writeFile('src/app/image-review-fixture/page.tsx', await readFile('tests/fixtures/image-review.tsx'), { flag: 'wx' });
    const actor = await db.user.findFirstOrThrow({ where: { isActive: true, role: 'admin' }, select: { id: true } });
    const context = await browser.newContext({ viewport: { width: 390, height: 1000 }, reducedMotion: 'reduce' });
    // Leave a mocked socket open so dev HMR cannot reload the page mid-assertion.
    await context.routeWebSocket('**/*', () => {});
    const payload = Buffer.from(JSON.stringify({ userId: actor.id, expiresAt: Date.now() + 3600000 })).toString('base64url');
    await context.addCookies([{ name: 'tm_session', value: `${payload}.${createHmac('sha256', process.env.AUTH_SECRET!).update(payload).digest('base64url')}`, url: base, httpOnly: true, sameSite: 'Lax' }]);
    const anonymous = await browser.newContext();
    for (const endpoint of ['/api/admin/media/upload', '/api/admin/media/11111111-1111-4111-8111-111111111111/process']) {
      assert.equal((await anonymous.request.post(base + endpoint, { headers: { Origin: base } })).status(), 401);
    }
    assert.equal((await anonymous.request.get(base + '/api/admin/media/11111111-1111-4111-8111-111111111111/original')).status(), 401);
    for (const origin of ['https://unapproved.invalid', 'null']) {
      assert.equal((await context.request.post(base + '/api/admin/media/upload', { headers: { Origin: origin, 'Content-Type': 'application/octet-stream', 'X-Forwarded-Host': 'www.learntm.ge' }, data: Buffer.from('x') })).status(), 403);
    }
    assert.equal((await context.request.post(base + '/api/admin/media/upload', { headers: { Origin: base, 'Content-Type': 'application/json' }, data: '{}' })).status(), 415);
    console.log('PASS authenticated upload/original/retry boundaries and strict local origin validation');

    const artwork = Buffer.from('<svg width="1800" height="2737"><rect width="100%" height="100%" fill="#f8f5ea"/><rect x="40" y="40" width="1720" height="2657" fill="none" stroke="#4a3352" stroke-width="8"/><text x="80" y="150" font-size="70" fill="#3b2742">Consciousness</text><text x="80" y="240" font-size="40">and meditation</text><text x="80" y="400" font-size="18">Scientific labels: p &lt; 0.05 | 1234567890 | 0.001</text><path d="M80 900H1600M80 900V2100M80 1900L600 1300L1200 1700L1600 1100" fill="none" stroke="#b98419" stroke-width="6"/></svg>');
    const cover = await sharp(artwork).removeAlpha().resize({ width: 900 }).png().toBuffer();
    const uploaded = await context.request.post(base + '/api/admin/media/upload', { headers: { Origin: base, 'Content-Type': 'application/octet-stream', 'X-Upload-Filename': 'local-qualification.png' }, data: cover, timeout: 120000 });
    assert.equal(uploaded.status(), 201, await uploaded.text());
    const data = await uploaded.json(); ids.push(data.id);
    const readyDeadline = Date.now() + 90_000;
    while ((await db.media.findUniqueOrThrow({ where: { id: data.id } })).imageState === 'pending' && Date.now() < readyDeadline) await new Promise(resolve => setTimeout(resolve, 250));
    const row = await db.media.findUniqueOrThrow({ where: { id: data.id } });
    data.image = JSON.parse(row.imageManifest!);
    blobs.push(row.blobName, ...data.image.variants.map((v: { key: number }) => `renditions/${data.id}/v1/${v.key}.webp`));
    assert.equal(row.contentType, 'image/png'); assert.equal(row.imageState, 'ready'); assert.equal(row.byteSize, cover.length);
    const original = await context.request.get(base + `/api/admin/media/${data.id}/original`);
    assert.equal(original.status(), 200); assert.equal(hash(await original.body()), hash(cover));
    assert.match(original.headers()['cache-control']!, /private, no-store/); assert.match(original.headers()['content-disposition']!, /attachment/);
    const display = await anonymous.request.get(base + data.url);
    assert.equal(display.status(), 200); assert.equal(display.headers()['content-type'], 'image/png');
    assert.equal((await sharp(await display.body()).metadata()).width, 900);
    const variantUrl = `${base}/api/media/${data.id}/renditions/v1/320.webp`;
    const variant = await anonymous.request.get(variantUrl);
    assert.equal(variant.status(), 200); assert.match(variant.headers()['cache-control']!, /max-age=31536000, immutable/);
    const etag = variant.headers().etag!;
    const notModified = await anonymous.request.get(variantUrl, { headers: { 'If-None-Match': etag } });
    assert.equal(notModified.status(), 304); assert.equal((await notModified.body()).length, 0);
    assert.equal((await anonymous.request.get(`${base}/api/media/${data.id}/renditions/v1/321.webp`)).status(), 404);
    assert.equal((await anonymous.request.get(`${base}/api/media/${data.id}/renditions/v2/320.webp`)).status(), 404);
    console.log('PASS qualified PNG upload, exact original download, unchanged PNG public default, immutable renditions and 304');

    const legacy = await sharp({ create: { width: 700, height: 500, channels: 3, background: '#9baec0' } }).jpeg().toBuffer();
    const legacyBlob = `qualification/${crypto.randomUUID()}.jpg`; blobs.push(legacyBlob);
    await container.getBlockBlobClient(legacyBlob).uploadData(legacy, { blobHTTPHeaders: { blobContentType: 'image/jpeg' } });
    const old = await db.media.create({ data: { blobName: legacyBlob, contentType: 'image/jpeg', originalName: 'legacy-qualification.jpg', byteSize: legacy.length, uploadedById: actor.id } }); ids.push(old.id);
    assert.equal(hash(await (await anonymous.request.get(`${base}/api/media/${old.id}`)).body()), hash(legacy));
    const processed = await context.request.post(`${base}/api/admin/media/${old.id}/process`, { headers: { Origin: base }, timeout: 120000 });
    assert.equal(processed.status(), 200, await processed.text());
    const oldReady = await db.media.findUniqueOrThrow({ where: { id: old.id } });
    const oldManifest = JSON.parse(oldReady.imageManifest!);
    blobs.push(...oldManifest.variants.map((v: { key: number }) => `renditions/${old.id}/v1/${v.key}.webp`));
    assert.equal(oldReady.blobName, old.blobName); assert.equal(oldReady.byteSize, old.byteSize);
    assert.equal(hash(await (await anonymous.request.get(`${base}/api/media/${old.id}`)).body()), hash(legacy));
    const resumed = await context.request.post(`${base}/api/admin/media/${old.id}/process`, { headers: { Origin: base } });
    assert.equal((await resumed.json()).skipped, true);
    assert.equal((await db.media.findUniqueOrThrow({ where: { id: old.id } })).imageManifest, oldReady.imageManifest);
    await db.media.update({ where: { id: old.id }, data: { imageState: 'failed' } });
    const blocked = await anonymous.request.get(`${base}/api/media/${old.id}`);
    assert.equal(blocked.status(), 200); assert.equal(hash(await blocked.body()), hash(legacy));
    const recovered = await context.request.post(`${base}/api/admin/media/${old.id}/process`, { headers: { Origin: base }, timeout: 120000 });
    assert.equal(recovered.status(), 200, await recovered.text());
    assert.equal((await db.media.findUniqueOrThrow({ where: { id: old.id } })).imageManifest, oldReady.imageManifest);
    console.log('PASS additive existing-media processing, unchanged legacy URL bytes, and idempotent resume');

    const page = await context.newPage(); const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const selections: unknown[] = [];
    for (const [width, dpr] of [[390, 1], [768, 1], [1440, 1], [390, 3]] as const) {
      const view = dpr === 1 ? context : await browser.newContext({ viewport: { width, height: 1000 }, deviceScaleFactor: dpr, reducedMotion: 'reduce' });
      if (dpr !== 1) await view.routeWebSocket('**/*', () => {});
      const target = dpr === 1 ? page : await view.newPage();
      await target.setViewportSize({ width, height: 1000 });
      const html = await target.goto(`${base}/image-review-fixture?id=${data.id}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
      assert.equal(html?.status(), 200); assert((await html!.text()).includes('320.webp 320w'));
      await target.evaluate(() => document.fonts.ready);
      // Full-page screenshots otherwise leave below-fold lazy images as unloaded placeholders.
      for (const image of await target.locator('img').all()) await image.scrollIntoViewIfNeeded();
      await target.waitForFunction(() => [...document.images].every(img => img.complete && img.naturalWidth > 0));
      await target.locator('#books-heading').waitFor();
      await target.locator('#books-heading').scrollIntoViewIfNeeded();
      await target.waitForFunction(() => { const image = document.querySelector<HTMLImageElement>('section[aria-labelledby="books-heading"] img'); return image?.complete && image.naturalWidth > 0; });
      const selected = await target.evaluate(() => {
        const shelf = document.querySelector<HTMLImageElement>('section[aria-labelledby="books-heading"] img')!;
        const images = [...document.querySelectorAll<HTMLImageElement>('img[srcset]')];
        return { width: innerWidth, dpr: devicePixelRatio, currentSrc: shelf.currentSrc, coverWidth: shelf.getBoundingClientRect().width,
          responsiveImages: images.length, overflow: document.documentElement.scrollWidth > innerWidth,
          inlineSizes: document.querySelector('figure img')?.getAttribute('sizes'),
          heroPriority: document.querySelector('[data-standard-article-hero] img')?.getAttribute('fetchpriority'),
          images: [...document.images].map(img => ({ width: img.clientWidth, height: img.clientHeight, naturalWidth: img.naturalWidth, currentSrc: img.currentSrc })) };
      });
      assert.equal(selected.overflow, false); assert(selected.responsiveImages >= 10); assert.equal(selected.heroPriority, 'high');
      assert(await target.locator('#structured-figure img[srcset]').count());
      assert(await target.locator('[data-editorial-image] img[srcset]').count());
      assert((await target.locator('[data-static-image] img').getAttribute('src'))?.startsWith('/_next/image?'));
      assert(selected.inlineSizes?.includes('480px'));
      // The same fixture uses this cover as a full-width hero too. Browsers may reuse its cached larger candidate.
      assert(data.image.variants.some((v: { key: number }) => selected.currentSrc.endsWith(`/${v.key}.webp`)), JSON.stringify(selected));
      selections.push(selected);
      if (dpr === 1) await target.screenshot({ path: `private/image-pipeline/preview-${width}.png`, fullPage: true });
      if (dpr !== 1) await view.close();
    }
    assert.deepEqual(errors, []);
    for (const dpr of [1, 3]) {
      const isolated = await browser.newContext({ viewport: { width: 390, height: 1000 }, deviceScaleFactor: dpr });
      await isolated.routeWebSocket('**/*', () => {});
      const only = await isolated.newPage();
      await only.goto(`${base}/image-review-fixture?id=${data.id}&shelf=1`);
      await only.waitForFunction(() => { const img = document.querySelector('img'); return img?.complete && img.naturalWidth > 0; });
      assert((await only.locator('img').evaluate(img => (img as HTMLImageElement).currentSrc)).endsWith(dpr === 3 ? '/640.webp' : '/320.webp'));
      await isolated.close();
    }
    await writeFile('private/image-pipeline/browser-results.json', JSON.stringify({ selections, errors }, null, 2));
    console.log('PASS server-rendered responsive book/article/card/inline images, eager hero, mobile/tablet/desktop and DPR 3');
    await anonymous.close(); await context.close();
  } finally {
    for (const id of ids) {
      const row = await db.media.findUnique({ where: { id } });
      if (row?.imageManifest) for (const v of JSON.parse(row.imageManifest).variants) blobs.push(`renditions/${id.toLowerCase()}/v1/${v.key}.webp`);
      if (row) { blobs.push(row.blobName); await db.media.delete({ where: { id } }); }
    }
    for (const name of new Set(blobs)) await container.getBlockBlobClient(name).deleteIfExists();
    if (ownsFixture) { await rm('src/app/image-review-fixture/page.tsx', { force: true }); await rmdir('src/app/image-review-fixture'); }
    await browser.close(); await db.$disconnect();
  }
  const verifier = createPrismaClient();
  try {
    for (const [table, expected] of Object.entries(before)) {
      assert(/^[a-z_]+$/.test(table));
      const rows = await verifier.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM dbo.[${table}]`);
      if (table === 'media') for (const row of rows) { delete row.imageManifest; delete row.imageState; }
      assert.deepEqual({ count: rows.length, sha256: hash(Buffer.from(JSON.stringify(rows.map(row => JSON.stringify(row)).sort()))) }, expected, table);
    }
    console.log('PASS existing book/article/media/settings fingerprints unchanged; only synthetic test media removed');
  } finally { await verifier.$disconnect(); }
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
