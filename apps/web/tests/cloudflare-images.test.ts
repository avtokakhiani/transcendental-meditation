import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cloudflareImageEligible, IMAGE_WIDTHS, mediaImageAttributes, type MediaImageMetadata } from '../src/lib/media-images';
import { renderRichHtmlWithImages, sanitizeRichHtml } from '../src/server/sanitize';
import { loadMediaImages } from '../src/server/services/media';
import { cloudflareImagesForHost, cloudflareImagesForPublicPage } from '../src/server/cloudflare-images';
import { runMediaWorker } from '../src/server/media-worker';

const id = '11111111-1111-4111-8111-111111111111';
const src = `/api/media/${id}`;
const manifest: MediaImageMetadata = {
  version: 1, width: 3000, height: 1800, animated: false, profile: 'detail', originalSha256: 'a'.repeat(64),
  originalContentType: 'image/jpeg', variants: [], edgeEligible: true,
};
const original = { contentType: 'image/jpeg', originalName: 'photo.jpg', byteSize: 1_500_000 };

test('edge urls use only fixed original-source widths and preserve native dimensions', () => {
  const attrs = mediaImageAttributes(src, manifest, '960px', true);
  assert.equal(attrs.width, 3000);
  assert.equal(attrs.height, 1800);
  assert.equal(attrs.sizes, '960px');
  for (const width of IMAGE_WIDTHS) {
    assert.ok(attrs.srcSet?.includes(`/cdn-cgi/image/width=${width},fit=scale-down,quality=90,format=auto,onerror=redirect${src} ${width}w`));
  }
  assert.equal(attrs.srcSet?.match(/\/cdn-cgi\/image\//g)?.length, IMAGE_WIDTHS.length);
  assert.deepEqual(mediaImageAttributes(`https://www.learntm.ge${src}`, manifest, '960px', true), attrs);
  assert.deepEqual(mediaImageAttributes(`https://learntm.ge${src}`, manifest, '960px', true), attrs);
  const narrow = mediaImageAttributes(src, { ...manifest, width: 500, height: 800 }, '100vw', true);
  assert.ok(narrow.srcSet?.includes(`width=640,fit=scale-down,quality=90,format=auto,onerror=redirect${src} 500w`));
  assert.equal(narrow.srcSet?.match(/\/cdn-cgi\/image\//g)?.length, 2);
  assert.deepEqual(mediaImageAttributes(src, manifest), {});
});

test('eligibility excludes unknown, animated, small, graphic-format and named branding media', () => {
  assert.equal(cloudflareImageEligible(manifest, original), true);
  assert.equal(cloudflareImageEligible(undefined, original), false);
  assert.equal(cloudflareImageEligible({ ...manifest, animated: true }, original), false);
  assert.equal(cloudflareImageEligible({ ...manifest, width: 200 }, original), false);
  for (const contentType of ['image/gif', 'image/tiff', 'image/svg+xml']) {
    assert.equal(cloudflareImageEligible(manifest, { ...original, contentType }), false);
  }
  assert.equal(cloudflareImageEligible(manifest, { ...original, originalName: 'learntm-logo.png' }), false);
  for (const url of ['/images/logo.png', `/api/admin/media/${id}/original`, `https://unapproved.invalid${src}`, `https://www.learntm.ge.evil.invalid${src}`, `${src}?token=abc`, `${src}/renditions/v1/640.webp`]) {
    assert.deepEqual(mediaImageAttributes(url, manifest, '100vw', true), {});
  }
  assert.deepEqual(mediaImageAttributes(src, { ...manifest, edgeEligible: false }, '100vw', true), {});
});

test('old Azure renditions remain available when the edge switch is disabled', async () => {
  const variant = { width: 640, height: 384, key: 640, bytes: 10, sha256: 'b'.repeat(64) };
  const second = '22222222-2222-4222-8222-222222222222';
  const db = { media: { findMany: async () => [
    { id, ...original, imageState: 'ready', imageManifest: JSON.stringify({ ...manifest, variants: [variant] }) },
    { id: second, ...original, imageState: 'edge', imageManifest: JSON.stringify(manifest) },
  ] } };
  const metadata = await loadMediaImages(db as unknown as Parameters<typeof loadMediaImages>[0], [src, `/api/media/${second}`]);
  assert.deepEqual(metadata[id]?.variants, [variant]);
  assert.equal(metadata[second]?.edgeEligible, true);
  assert.equal(mediaImageAttributes(src, metadata[id]).src, `${src}/renditions/v1/640.webp`);
  assert.match(mediaImageAttributes(src, metadata[id], '100vw', true).src!, /^\/cdn-cgi\/image\//);
  assert.deepEqual(mediaImageAttributes(`/api/media/${second}`, metadata[second]), {});
});

test('rich HTML emits trusted responsive URLs and a direct fallback without persisting attributes', () => {
  const html = `<img src="${src}" alt="Book illustration" style="width:50%" onerror="alert(1)" data-original-src="https://evil.invalid/a" srcset="https://evil.invalid/a 1w">`;
  const rendered = renderRichHtmlWithImages(html, { [id]: manifest }, true);
  assert.ok(rendered.includes('format=auto,onerror=redirect'));
  assert.ok(rendered.includes(`data-original-src="${src}"`));
  assert.ok(rendered.includes('alt="Book illustration"'));
  assert.ok(rendered.includes('width="3000" height="1800"'));
  assert.ok(!rendered.includes('evil.invalid') && !rendered.includes('onerror="'));
  assert.ok(!sanitizeRichHtml(html).includes('data-original-src'));
});

test('edge delivery is explicitly enabled and restricted to public Cloudflare hosts', t => {
  const previous = process.env.CLOUDFLARE_IMAGES_ENABLED;
  t.after(() => previous === undefined ? delete process.env.CLOUDFLARE_IMAGES_ENABLED : process.env.CLOUDFLARE_IMAGES_ENABLED = previous);
  process.env.CLOUDFLARE_IMAGES_ENABLED = 'true';
  assert.equal(cloudflareImagesForHost('www.learntm.ge'), true);
  assert.equal(cloudflareImagesForHost('localhost:31997'), false);
  assert.equal(cloudflareImagesForHost('app-learntm-prod.azurewebsites.net'), false);
  assert.equal(cloudflareImagesForPublicPage(new Headers({ host: 'www.learntm.ge', 'x-learntm-public-path': '/books/book/2' })), true);
  assert.equal(cloudflareImagesForPublicPage(new Headers({ host: 'www.learntm.ge', 'x-learntm-public-path': '/admin/book-preview/book' })), false);
  assert.equal(cloudflareImagesForPublicPage(new Headers({ host: 'www.learntm.ge' })), false);
  process.env.CLOUDFLARE_IMAGES_ENABLED = 'false';
  assert.equal(cloudflareImagesForHost('www.learntm.ge'), false);
});

test('the scheduled worker marks inspected originals as edge-owned without opening storage', async t => {
  const platform = Object.getOwnPropertyDescriptor(process, 'platform')!;
  const previous = process.env.CLOUDFLARE_IMAGES_ENABLED;
  const workerEnabled = process.env.MEDIA_RENDITIONS_ENABLED;
  t.after(() => {
    Object.defineProperty(process, 'platform', platform);
    if (previous === undefined) delete process.env.CLOUDFLARE_IMAGES_ENABLED; else process.env.CLOUDFLARE_IMAGES_ENABLED = previous;
    if (workerEnabled === undefined) delete process.env.MEDIA_RENDITIONS_ENABLED; else process.env.MEDIA_RENDITIONS_ENABLED = workerEnabled;
  });
  Object.defineProperty(process, 'platform', { value: 'linux' });
  process.env.CLOUDFLARE_IMAGES_ENABLED = 'true';
  process.env.MEDIA_RENDITIONS_ENABLED = 'true';
  t.mock.method(process, 'availableMemory', () => 1024 * 1024 * 1024);
  const changes: unknown[] = [];
  const db = { media: {
    count: async () => 0,
    findFirst: async () => ({ id, ...original, imageState: 'pending', imageManifest: JSON.stringify(manifest) }),
    updateMany: async (value: unknown) => { changes.push(value); return { count: 1 }; },
  } };
  const storage = { openMediaBlob: async () => assert.fail('edge-owned original must not be downloaded'), uploadImageFile: async () => assert.fail('edge-owned original must not be re-encoded') };
  assert.equal((await runMediaWorker(db as unknown as Parameters<typeof runMediaWorker>[0], storage)).state, 'edge');
  assert.deepEqual(changes.at(-1), { where: { id, imageState: 'processing' }, data: { imageState: 'edge' } });
});
