import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import sharp from 'sharp';
import { processImage, stageImageRequest, stageImageStream, withImageJob, MAX_STREAMED_IMAGE_BYTES, IMAGE_WORKER_RSS } from '../src/server/image-processing';
import { UploadRejected } from '../src/server/bounded-upload';
import { mediaImageAttributes } from '../src/lib/media-images';
import { renderRichHtmlWithImages, sanitizeRichHtml } from '../src/server/sanitize';
import { loadMediaImages } from '../src/server/services/media';

sharp.cache(false); // The test parent must not retain native handles to files the worker owns.

const sha = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex');
const rejected = (status: number) => (error: unknown) => error instanceof UploadRejected && error.status === status;
const id = '11111111-1111-4111-8111-111111111111';

test('metadata lookup includes structured mediaId assets and deduplicates URL references', async () => {
  const requested: string[][] = [];
  const db = { media: { findMany: async (query: { where: { id: { in: string[] } } }) => { requested.push(query.where.id.in); return []; } } };
  await loadMediaImages(db as unknown as Parameters<typeof loadMediaImages>[0], [
    JSON.stringify({ asset: { kind: 'media', mediaId: id } }), `/api/media/${id}`, '<p>Plain content</p>',
  ]);
  assert.deepEqual(requested, [[id]]);
});

test('unqualified 16-bit input is rejected without changing its original bytes', async () => {
  await withImageJob(async directory => {
    const input = path.join(directory, 'input');
    await sharp({ create: { width: 200, height: 300, channels: 3, background: '#f8f5ea' } }).toColourspace('rgb16').png().toFile(input);
    const bytes = await readFile(input);
    await assert.rejects(processImage(directory), rejected(422));
    assert.equal(sha(await readFile(input)), sha(bytes));
  });
});

test('transparent PNG retains alpha and exact native pixels; no upscaling', async () => {
  await withImageJob(async directory => {
    const input = await sharp({ create: { width: 200, height: 150, channels: 4, background: { r: 90, g: 30, b: 140, alpha: .4 } } }).png().toBuffer();
    await writeFile(path.join(directory, 'input'), input);
    const result = await processImage(directory);
    assert.deepEqual(result.manifest.variants.map(v => v.width), [200]);
    const output = path.join(directory, '200.webp');
    assert.equal((await sharp(output).metadata()).hasAlpha, true);
    const expected = await sharp(input).withIccProfile('srgb').ensureAlpha().raw().toBuffer();
    const actual = await sharp(output).ensureAlpha().raw().toBuffer();
    assert.deepEqual(actual, expected);
  });
});

test('unqualified encoded size is rejected before decoding', async () => {
  await withImageJob(async directory => {
    await writeFile(path.join(directory, 'input'), Buffer.alloc(MAX_STREAMED_IMAGE_BYTES + 1));
    await assert.rejects(processImage(directory), rejected(422));
  });
});

test('EXIF orientation applies exactly once, camera photos use high quality and explicit detail stays lossless', async () => {
  await withImageJob(async directory => {
    const jpeg = await sharp({ create: { width: 800, height: 400, channels: 3, background: '#cc8844' } })
      .withMetadata({ orientation: 6 }).withExifMerge({ IFD0: { Make: 'Qualification camera', Model: 'Fixture' } }).jpeg().toBuffer();
    await writeFile(path.join(directory, 'input'), jpeg);
    const result = await processImage(directory, 'auto');
    assert.equal(result.manifest.width, 400); assert.equal(result.manifest.height, 800);
    assert.equal(result.manifest.profile, 'photo');
    assert.equal((await sharp(path.join(directory, '400.webp')).metadata()).orientation, undefined);
    const detail = await processImage(directory, 'detail'); assert.equal(detail.manifest.profile, 'detail');
  });
});

test('unqualified animations are rejected and originals remain unchanged', async () => {
  for (const format of ['gif', 'webp'] as const) await withImageJob(async directory => {
    const raw = Buffer.alloc(20 * 40 * 4, 255); raw.fill(0, 20 * 20 * 4);
    const input = await sharp(raw, { raw: { width: 20, height: 40, channels: 4, pageHeight: 20 } })[format]({ loop: 2, delay: [100, 200] }).toBuffer();
    await writeFile(path.join(directory, 'input'), input);
    await assert.rejects(processImage(directory), rejected(422));
    assert.equal(sha(await readFile(path.join(directory, 'input'))), sha(input));
  });
});

test('CMYK input is converted to tagged sRGB without changing normalized detail pixels', async () => {
  await withImageJob(async directory => {
    const input = await sharp({ create: { width: 120, height: 180, channels: 3, background: '#876abc' } }).withIccProfile('cmyk').jpeg().toBuffer();
    await writeFile(path.join(directory, 'input'), input);
    const result = await processImage(directory);
    assert.equal(result.manifest.profile, 'detail');
    const normalized = await sharp(input).autoOrient().withIccProfile('srgb').raw().toBuffer();
    const output = await sharp(path.join(directory, '120.webp')).raw().toBuffer();
    assert.deepEqual(output, normalized);
    assert((await sharp(path.join(directory, '120.webp')).metadata()).icc);
  });
});

test('corrupt, unsupported, multipage and excessive-pixel images fail without publishing output', async () => {
  await withImageJob(async directory => {
    await writeFile(path.join(directory, 'input'), Buffer.from('RIFF0000WEBPnot-an-image'));
    await assert.rejects(processImage(directory), rejected(422));
  });
  await withImageJob(async directory => {
    await sharp({ create: { width: 5000, height: 5000, channels: 3, background: '#ffffff' } }).png().toFile(path.join(directory, 'input'));
    await assert.rejects(processImage(directory), rejected(422));
  });
  await withImageJob(async directory => {
    await sharp(Buffer.alloc(20 * 40 * 3, 255), { raw: { width: 20, height: 40, channels: 3, pageHeight: 20 } }).tiff().toFile(path.join(directory, 'input'));
    await assert.rejects(processImage(directory), rejected(422));
  });
  await withImageJob(async directory => {
    await sharp({ create: { width: 4200, height: 4200, channels: 3, background: '#ffffff' } }).toColourspace('rgb16').tiff({ compression: 'lzw' }).toFile(path.join(directory, 'input'));
    assert.equal((await sharp(path.join(directory, 'input')).metadata()).depth, 'ushort');
    await assert.rejects(processImage(directory), rejected(422));
  });
  await withImageJob(async directory => {
    // libvips may coalesce identical frames, so a frame-limit fixture must retain distinct frames.
    const frames = Buffer.alloc(5 * 5 * 201 * 4, 255);
    for (let frame = 0; frame < 201; frame++) frames.fill(frame, frame * 100, frame * 100 + 3);
    await sharp(frames, { raw: { width: 5, height: 5 * 201, channels: 4, pageHeight: 5 } }).webp({ lossless: true, delay: Array(201).fill(100) }).toFile(path.join(directory, 'input'));
    assert.equal((await sharp(path.join(directory, 'input')).metadata()).pages, 201);
    await assert.rejects(processImage(directory), rejected(422));
  });
});

test('streaming accepts exactly 4 MiB and rejects extra streamed/declared bytes, origin spoofing and wrong request types', async t => {
  const old = process.env.NODE_ENV; Object.assign(process.env, { NODE_ENV: 'production' });
  t.after(() => old === undefined ? Reflect.deleteProperty(process.env, 'NODE_ENV') : Object.assign(process.env, { NODE_ENV: old }));
  await withImageJob(async directory => {
    async function* chunks(count: number) { for (let index = 0; index < count; index++) yield Buffer.alloc(1024 * 1024); }
    assert.equal(await stageImageStream(Readable.from(chunks(4)), directory), MAX_STREAMED_IMAGE_BYTES);
  }, { execution: 'offline' });
  await withImageJob(async directory => {
    async function* chunks() { for (let index = 0; index < 5; index++) yield Buffer.alloc(1024 * 1024); }
    await assert.rejects(stageImageStream(Readable.from(chunks()), directory), rejected(413));
  }, { execution: 'offline' });
  await withImageJob(async directory => {
    for (const origin of [null, 'null', 'https://unapproved.invalid', 'http://learntm.ge', 'https://learntm.ge.evil.invalid']) {
      const headers = new Headers({ 'content-type': 'application/octet-stream', 'x-forwarded-host': 'www.learntm.ge' });
      if (origin !== null) headers.set('origin', origin);
      await assert.rejects(stageImageRequest(new Request('http://localhost:31997/api/admin/media/upload', { method: 'POST', headers, body: 'x' }), directory), rejected(403));
    }
    for (const origin of ['https://www.learntm.ge', 'https://learntm.ge']) {
      const wrong = new Request('http://localhost:31997/api/admin/media/upload', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{}' });
      await assert.rejects(stageImageRequest(wrong, directory), rejected(415));
      const huge = new Request('http://localhost:31997/api/admin/media/upload', { method: 'POST', headers: { origin, 'content-type': 'application/octet-stream', 'content-length': String(MAX_STREAMED_IMAGE_BYTES + 1) }, body: 'x' });
      await assert.rejects(stageImageRequest(huge, directory), rejected(413));
    }
  }, { execution: 'offline' });
});

test('only one job is admitted and cancellation releases its temporary directory and lock', async () => {
  let directory = '';
  await withImageJob(async job => {
    directory = job;
    await assert.rejects(withImageJob(async () => {}), rejected(429));
    await writeFile(path.join(job, 'input'), await sharp({ create: { width: 100, height: 100, channels: 3, background: '#fff' } }).png().toBuffer());
    const controller = new AbortController(); controller.abort();
    await assert.rejects(processImage(job, 'detail', controller.signal), rejected(408));
  });
  await assert.rejects(access(directory));
  await withImageJob(async () => {});
});

test('worker deadline kills the child and releases admission after timeout', async t => {
  const timer = globalThis.setTimeout;
  let armed = false;
  t.mock.method(globalThis, 'setTimeout', ((callback: (...args: unknown[]) => void, milliseconds?: number, ...args: unknown[]) => {
    if (milliseconds === 90_000) { armed = true; return timer(callback, 1, ...args); }
    return timer(callback, milliseconds, ...args);
  }) as typeof setTimeout);
  let temporary = '';
  await withImageJob(async directory => {
    temporary = directory;
    await writeFile(path.join(directory, 'input'), await sharp({ create: { width: 100, height: 100, channels: 3, background: '#fff' } }).png().toBuffer());
    await assert.rejects(processImage(directory), rejected(422));
  });
  assert(armed); await assert.rejects(access(temporary));
  await withImageJob(async () => {});
});

test('low-memory admission refuses work and excessive worker RSS terminates the isolated process', async t => {
  let admitted = false;
  const memory = t.mock.method(process, 'availableMemory', () => 0);
  await assert.rejects(withImageJob(async () => { admitted = true; }), rejected(503));
  assert.equal(admitted, false); memory.mock.restore();
  await withImageJob(async directory => {
    await mkdir(path.join(directory, 'runtime'));
    // Fault-inject an over-budget isolated child; the production parent must kill it.
    await writeFile(path.join(directory, 'runtime/image-worker.cjs'), `setInterval(() => {}, 1000); process.send({rss:${IMAGE_WORKER_RSS + 1}});`);
    const previous = process.cwd();
    try { process.chdir(directory); await assert.rejects(processImage(directory), rejected(422)); }
    finally { process.chdir(previous); }
  });
  await withImageJob(async () => {});
});

test('responsive HTML enriches known IDs without rewriting storage, widening sanitization or changing legacy/external URLs', () => {
  const manifest = { version: 1 as const, width: 640, height: 960, profile: 'detail' as const, animated: false, originalSha256: 'a'.repeat(64),
    variants: [{ key: 320, width: 320, height: 480, bytes: 100, sha256: 'b'.repeat(64) }, { key: 640, width: 640, height: 960, bytes: 200, sha256: 'c'.repeat(64) }] };
  const url = `/api/media/${id}`;
  const html = `<p>Unchanged text</p><img src="${url}" alt="Graph" style="width:50%" onerror="alert(1)" srcset="https://evil.invalid/a 1w"><img src="https://example.invalid/image.png">`;
  const rendered = renderRichHtmlWithImages(html, { [id]: manifest });
  assert(rendered.includes('320.webp 320w')); assert(rendered.includes('640.webp 640w')); assert(rendered.includes('480px'));
  assert(!rendered.includes('onerror')); assert(!rendered.includes('evil.invalid')); assert(rendered.includes('https://example.invalid/image.png'));
  assert(!sanitizeRichHtml(html).includes('srcset'));
  assert.deepEqual(mediaImageAttributes(url), {});
  assert.deepEqual(mediaImageAttributes('https://unapproved.invalid/image', manifest), {});
});
