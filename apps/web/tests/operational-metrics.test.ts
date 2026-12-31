import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { BlobServiceClient } from '@azure/storage-blob';
import { createMetrics, installMetrics, measureWorker } from '../src/server/operational-metrics';
import { createAzurePrivacyStore, provisionAzurePrivacyStore } from '../src/server/privacy-azure';
import { ImageAdmissionRejected } from '../src/server/image-processing';
import { onRequestError } from '../src/instrumentation';

test('bounded snapshots survive a failed write and never serialize request, SQL or error values', async () => {
  let now = Date.now();
  const logs: string[] = [];
  const metrics = createMetrics(async record => {
    logs.push(JSON.stringify(record));
    if (logs.length === 1) throw Error('secret');
  }, () => now);
  await metrics.startup('sql');
  metrics.admission('temp-space');
  await Promise.resolve();
  for (let i = 0; i < 1000; i++) metrics.error('route');
  assert.equal(logs.length, 2);
  now += 5 * 60000;
  metrics.worker('meeting', 'idle', 2.4);
  now += 55 * 60000;
  metrics.worker('meeting', 'ok', 0);
  assert.equal(logs.length, 3);
  const latest = JSON.parse(logs[2]!);
  assert.equal(latest.writeFailures, 1);
  assert.equal(latest.errors.route, 1000);
  assert.equal(latest.memoryBytes.samples, 4);
  assert.equal(latest.workers.meeting.totalMs, 2);
  assert.equal(latest.admission['temp-space'], 1);
  assert.equal(latest.startup.outcome, 'sql');
  assert(!logs.join('').includes('secret'));
  assert(logs[1]!.length < 2048);
});

test('worker errors propagate unchanged and hook and image events contain only categories', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const logs: string[] = [];
  const metrics = installMetrics(async record => { logs.push(JSON.stringify(record)); });
  await metrics.startup('ready');
  const failure = Error('private');
  await assert.rejects(measureWorker('media', async () => { throw failure; }, () => 'ok'), error => error === failure);
  await onRequestError(failure as never, { path: '/private' } as never, { routeType: 'action' } as never);
  assert.equal(new ImageAdmissionRejected('memory', 120).status, 503);
  t.mock.timers.tick(3600000);
  assert.equal(await measureWorker('indexNow', async () => 3, () => 'ok'), 3);
  const latest = JSON.parse(logs.at(-1)!);
  assert.equal(latest.workers.media.failed, 1);
  assert.equal(latest.workers.indexNow.ok, 1);
  assert.equal(latest.errors.action, 1);
  assert.equal(latest.admission.memory, 1);
  assert(!logs.join('').includes('private'));
});

test('private Azurite diagnostics can be listed, read and pruned without altering the ledger', async () => {
  process.loadEnvFile('.env');
  const service = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING!);
  assert.equal(new URL(service.url).origin, 'http://127.0.0.1:10010');
  const container = service.getContainerClient('metrics-' + randomUUID());
  const id = randomUUID();
  await container.create();
  try {
    await provisionAzurePrivacyStore(container, id, []);
    const store = createAzurePrivacyStore(container, id);
    const before = await store.checkpoint();
    const metrics = createMetrics(store.log);
    await metrics.startup('ready');
    const files = [];
    for await (const file of container.listBlobsFlat({ prefix: 'logs/learntm-' })) files.push(file.name);
    assert.equal(files.length, 1);
    const blob = container.getBlockBlobClient(files[0]!);
    const record = JSON.parse((await blob.downloadToBuffer()).toString());
    assert.equal(record.event, 'runtime_v1');
    assert.equal(record.startup.outcome, 'ready');
    assert(record.memoryBytes.rss > 0 && record.memoryBytes.heapUsed > 0 && record.memoryBytes.available >= 0);
    assert.equal((await blob.getProperties()).cacheControl, 'no-store');
    await store.prune(new Date(Date.now() + 91 * 86400000));
    assert.equal(await blob.exists(), false);
    assert.deepEqual(await store.checkpoint(), before);
  } finally {
    await container.deleteIfExists();
  }
});
