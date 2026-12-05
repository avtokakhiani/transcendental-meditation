import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { BlobServiceClient } from '@azure/storage-blob';
import { azureBlobClient } from '../src/server/azure-storage-client';
import { AZURE_LEDGER, createAzurePrivacyStore, provisionAzurePrivacyStore, azurePrivacyEnabled } from '../src/server/privacy-azure';
import { productionAdminAllowed } from '../src/server/admin-access';
import { reserveLoginAttempt } from '../src/server/login-throttle';
import { boundedUploadForm, UploadRejected } from '../src/server/bounded-upload';

test('Azure identity refuses production shared keys and separates private state configuration', () => {
  const before = process.env.NODE_ENV;
  try {
    Object.assign(process.env, { NODE_ENV: 'production' });
    assert.throws(() => azureBlobClient('synthetic', 'not-a-real-connection'));
    assert.equal(azureBlobClient('synthetic').url, 'https://synthetic.blob.core.windows.net/');
    assert.throws(() => azureBlobClient('bad/account'));
    const backend = process.env.PRIVACY_STORAGE_BACKEND;
    try { process.env.PRIVACY_STORAGE_BACKEND = 'vercel-blob'; assert.throws(azurePrivacyEnabled); }
    finally { if (backend === undefined) delete process.env.PRIVACY_STORAGE_BACKEND; else process.env.PRIVACY_STORAGE_BACKEND = backend; }
  } finally { if (before === undefined) delete (process.env as Record<string, string | undefined>).NODE_ENV; else Object.assign(process.env, { NODE_ENV: before }); }
});

test('production admin boundary requires verified platform identity, approved tenant and owner', () => {
  const env = { NODE_ENV: 'production', AZURE_ADMIN_AUTH_VERIFIED: 'true', AZURE_ADMIN_TENANT_ID: 'tenant', AZURE_ADMIN_OBJECT_IDS: 'owner,deputy' };
  const principal = (tenant = 'tenant', object = 'owner', auth = 'aad') => new Headers({ 'x-ms-client-principal': Buffer.from(JSON.stringify({ auth_typ: auth, claims: [{ typ: 'tid', val: tenant }, { typ: 'oid', val: object }] })).toString('base64') });
  assert.equal(productionAdminAllowed(new Headers(), env), false);
  assert.equal(productionAdminAllowed(principal(), env), true);
  assert.equal(productionAdminAllowed(principal('other'), env), false);
  assert.equal(productionAdminAllowed(principal('tenant', 'stranger'), env), false);
  assert.equal(productionAdminAllowed(principal('tenant', 'owner', 'unknown'), env), false);
  assert.equal(productionAdminAllowed(principal(), { ...env, AZURE_ADMIN_AUTH_VERIFIED: 'false' }), false);
  assert.equal(productionAdminAllowed(new Headers({ 'x-ms-client-principal': 'broken' }), env), false);
  const user = randomUUID(), now = Date.now();
  for (let i = 0; i < 5; i++) assert(reserveLoginAttempt(user, now));
  assert.equal(reserveLoginAttempt(user, now), false);
  assert(reserveLoginAttempt(user, now + 15 * 60 * 1000));
});

test('upload streaming enforces origin and byte limits before multipart parsing', async () => {
  const make = (body: BodyInit, headers: Record<string, string> = {}) => new Request('http://localhost/api/admin/media', { method: 'POST', headers: { origin: 'http://localhost', 'content-type': 'multipart/form-data; boundary=x', ...headers }, body });
  const status = (expected: number) => (e: unknown) => e instanceof UploadRejected && e.status === expected;
  await assert.rejects(boundedUploadForm(make('x', { origin: 'https://sibling.invalid' }), 100), status(403));
  await assert.rejects(boundedUploadForm(make('x', { 'content-length': '101' }), 100), status(413));
  await assert.rejects(boundedUploadForm(make('x'.repeat(101)), 100), status(413));
  await assert.rejects(boundedUploadForm(make('broken'), 100), status(400));
  const form = new FormData(); form.set('file', new File(['safe'], 'synthetic.png', { type: 'image/png' }));
  const request = new Request('http://localhost/api/admin/media', { method: 'POST', headers: { origin: 'http://localhost' }, body: form });
  assert.equal(((await boundedUploadForm(request, 2000)).get('file') as File).name, 'synthetic.png');
});

test('disposable Azurite ledger: provisioning, integrity, concurrency, receipts, restart, expiry and isolation', async () => {
  process.loadEnvFile('.env');
  const connection = process.env.AZURE_STORAGE_CONNECTION_STRING!;
  assert.match(connection, /BlobEndpoint=http:\/\/(localhost|127\.0\.0\.1):10010\//);
  const service = BlobServiceClient.fromConnectionString(connection);
  const token = randomUUID().replaceAll('-', '');
  const container = service.getContainerClient(`reconcile-state-${token}`);
  const media = service.getContainerClient(`reconcile-media-${token}`);
  const id = randomUUID(), store = createAzurePrivacyStore(container, id);
  await container.create(); await media.create();
  try {
    await assert.rejects(store.read());
    await provisionAzurePrivacyStore(container, id, []);
    await assert.rejects(provisionAzurePrivacyStore(container, id, []));
    await assert.rejects(createAzurePrivacyStore(container, randomUUID()).read());
    await assert.rejects(createAzurePrivacyStore(container, id, 1).read());
    const entries = Array.from({ length: 6 }, () => ({ scope: 'corporate' as const, targetId: randomUUID(), deletedAt: new Date().toISOString() }));
    await Promise.all(entries.map(e => store.append(e)));
    assert.equal((await createAzurePrivacyStore(container, id).read()).length, 6);
    await Promise.all(['receipt-one', 'receipt-two'].map(receipt => store.append({ ...entries[0]!, externalEmailIds: [receipt] })));
    const merged = (await store.read()).find(e => e.targetId === entries[0]!.targetId)!;
    assert.deepEqual(merged.externalEmailIds?.sort(), ['receipt-one', 'receipt-two']);
    assert.equal(merged.deletedAt, entries[0]!.deletedAt);
    await store.append({ ...entries[0]!, externalEmailIds: ['gmail_confirm', 'gmail_reminder'] });
    await assert.rejects(store.append({ ...entries[0]!, externalEmailIds: Array.from({ length: 9 }, (_, i) => `receipt_${i}`) }));
    const old = { scope: 'registration' as const, targetId: randomUUID(), deletedAt: new Date(Date.now() - 91 * 86400000).toISOString() };
    await store.append(old);
    await store.log({ event: 'maintenance_success' }, new Date(Date.now() - 91 * 86400000));
    await store.log({ event: 'maintenance_success' }, new Date());
    await container.getBlockBlobClient('unrelated.keep').uploadData(Buffer.from('preserve'));
    await store.prune();
    assert.equal((await store.read()).length, 6);
    assert(await container.getBlobClient('unrelated.keep').exists());
    const logs = []; for await (const log of container.listBlobsFlat({ prefix: 'logs/' })) logs.push(log);
    assert.equal(logs.length, 1);
    // Media restore/replacement cannot change independent privacy state.
    const checkpoint = await store.checkpoint(); await media.delete(); await media.create();
    assert.deepEqual(await store.checkpoint(), checkpoint);
    const blob = container.getBlockBlobClient(AZURE_LEDGER), original = await blob.downloadToBuffer();
    await blob.uploadData(Buffer.from('{broken')); await assert.rejects(store.read());
    const changed = JSON.parse(original.toString()); changed.entries = {};
    await blob.uploadData(Buffer.from(JSON.stringify(changed))); await assert.rejects(store.read());
    await blob.uploadData(original); assert.deepEqual(await store.checkpoint(), checkpoint);
    await container.setAccessPolicy('blob'); await assert.rejects(store.read());
    await assert.rejects(store.log({ event: 'maintenance_success' }, new Date()));
    await container.setAccessPolicy(); assert.deepEqual(await store.checkpoint(), checkpoint);
    await blob.delete(); await assert.rejects(store.append(entries[0]!)); await assert.rejects(store.read());
  } finally { await container.deleteIfExists(); await media.deleteIfExists(); }
});
