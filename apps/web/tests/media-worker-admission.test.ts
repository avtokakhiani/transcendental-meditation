import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runMediaWorker } from '../src/server/media-worker';
import { ImageAdmissionRejected, withImageJob, withOriginalUpload } from '../src/server/image-processing';

test('low memory logs the admission sample and leaves pending media untouched', async t => {
  const platform = Object.getOwnPropertyDescriptor(process, 'platform')!;
  const enabled = process.env.MEDIA_RENDITIONS_ENABLED;
  t.after(() => {
    Object.defineProperty(process, 'platform', platform);
    if (enabled === undefined) delete process.env.MEDIA_RENDITIONS_ENABLED;
    else process.env.MEDIA_RENDITIONS_ENABLED = enabled;
  });
  Object.defineProperty(process, 'platform', { value: 'linux' });
  process.env.MEDIA_RENDITIONS_ENABLED = 'true';
  const memory = t.mock.method(process, 'availableMemory', () => 303 * 1024 * 1024);
  const warn = t.mock.method(console, 'warn', () => {});
  const db = new Proxy({} as Parameters<typeof runMediaWorker>[0], {
    get() { assert.fail('admission must precede database access'); },
  });
  assert.deepEqual(await runMediaWorker(db), { state: 'waiting', interrupted: 0 });
  assert.equal(memory.mock.callCount(), 1);
  assert.equal(warn.mock.callCount(), 1);
  const call = warn.mock.calls[0];
  assert(call);
  assert.deepEqual(JSON.parse(call.arguments[0]), {
    event: 'media-worker-skipped', reason: 'memory', availableMiB: 303,
  });
});

test('server-only admission at 312 MiB keeps the existing upload and singleton guards', async t => {
  const platform = Object.getOwnPropertyDescriptor(process, 'platform')!;
  const enabled = process.env.MEDIA_RENDITIONS_ENABLED;
  t.after(() => {
    Object.defineProperty(process, 'platform', platform);
    if (enabled === undefined) delete process.env.MEDIA_RENDITIONS_ENABLED;
    else process.env.MEDIA_RENDITIONS_ENABLED = enabled;
  });
  Object.defineProperty(process, 'platform', { value: 'linux' });
  process.env.MEDIA_RENDITIONS_ENABLED = 'true';
  t.mock.method(process, 'availableMemory', () => 312 * 1024 * 1024);
  await assert.rejects(withOriginalUpload(async () => assert.fail('original upload guard bypassed')),
    (error: unknown) => error instanceof ImageAdmissionRejected && error.resource === 'memory');
  await withImageJob(async () => {
    await assert.rejects(withImageJob(async () => assert.fail('second rendition admitted'), { execution: 'server' }),
      (error: unknown) => error instanceof ImageAdmissionRejected && error.resource === 'lease-held');
  }, { execution: 'server' });
});
