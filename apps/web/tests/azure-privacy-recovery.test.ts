import { createPrismaClient } from '../src/server/sql-client.mjs';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { BlobServiceClient } from '@azure/storage-blob';
import { createAzurePrivacyStore, provisionAzurePrivacyStore, AZURE_LEDGER } from '../src/server/privacy-azure';
import { erasePrivateRecord, reapplyErasureLedger } from '../src/server/services/privacy';

test('Azure journal protects SQL erasure transactions and replays old SQL records without losing provider receipts', async () => {
  process.loadEnvFile('.env');
  assert.match(process.env.DATABASE_URL!, /^sqlserver:\/\/(localhost|127\.0\.0\.1):1434;/);
  assert(process.env.ARTICLE_BACKUP_RUN, 'Use a fresh verified disposable restore manifest');
  const backup = JSON.parse(await readFile(`private/article-foundation/${process.env.ARTICLE_BACKUP_RUN}/backup.json`, 'utf8'));
  assert.match(backup.restoredDatabase, /^article_foundation_restore_\d+$/);
  const url = process.env.DATABASE_URL!.replace(/database=[^;]+/, `database=${backup.restoredDatabase}`);
  assert.notEqual(url, process.env.DATABASE_URL);
  const db = createPrismaClient({ url: url, log: [] });
  const connection = process.env.AZURE_STORAGE_CONNECTION_STRING!;
  assert.match(connection, /BlobEndpoint=http:\/\/(localhost|127\.0\.0\.1):10010\//);
  const container = BlobServiceClient.fromConnectionString(connection).getContainerClient(`azure-recovery-${randomUUID().replaceAll('-', '')}`);
  const storeId = randomUUID(), store = createAzurePrivacyStore(container, storeId);
  const savedSettings = { ...process.env };
  const id = randomUUID(), now = new Date();
  await container.create();
  try {
    const row = await db.corporateInquiry.create({ data: {
      id, deduplicationKey: createHash('sha256').update(id).digest('hex'), name: 'Synthetic recovery', organization: 'Synthetic',
      email: 'recovery@example.invalid', phone: '', contactMethod: 'email', message: 'Synthetic fixture',
      lastBusinessContactAt: now, retentionExpiresAt: new Date(now.getTime() + 86400000), adminEmailId: 'synthetic-receipt',
    } });
    await assert.rejects(erasePrivateRecord(db, 'corporate', id, { journal: e => store.append(e) }));
    assert(await db.corporateInquiry.findUnique({ where: { id } }), 'Missing ledger cannot commit a SQL deletion');
    await provisionAzurePrivacyStore(container, storeId, []);
    // Use the provisioned identity from the manifest, rather than manufacturing a replacement ledger.
    const manifest = JSON.parse((await container.getBlockBlobClient(AZURE_LEDGER).downloadToBuffer()).toString());
    const active = createAzurePrivacyStore(container, manifest.storeId);
    Object.assign(process.env, { PRIVACY_STORAGE_BACKEND: 'azure-blob', PRIVACY_AZURE_STORAGE_ACCOUNT: 'independentstate',
      PRIVACY_AZURE_STORAGE_CONTAINER: container.containerName, PRIVACY_AZURE_STORE_ID: storeId,
      PRIVACY_AZURE_STORAGE_CONNECTION_STRING: connection, PRIVACY_AZURE_MIN_GENERATION: '0' });
    await erasePrivateRecord(db, 'corporate', id);
    assert.equal(await db.corporateInquiry.findUnique({ where: { id } }), null);
    assert.deepEqual((await active.read())[0]!.externalEmailIds, ['synthetic-receipt']);
    await db.corporateInquiry.create({ data: row }); // Model a record resurrected from an older SQL recovery point.
    await reapplyErasureLedger(db); await reapplyErasureLedger(db);
    assert.equal(await db.corporateInquiry.findUnique({ where: { id } }), null);
    const tasks = await db.privacyErasure.findMany({ where: { targetId: id } });
    assert.equal(tasks.length, 1); assert.equal(tasks[0]!.externalDoneAt, null);
    assert.deepEqual(JSON.parse(tasks[0]!.externalEmailIds!), ['synthetic-receipt']);
  } finally {
    for (const name of Object.keys(process.env)) if (!(name in savedSettings)) delete process.env[name];
    Object.assign(process.env, savedSettings);
    await db.corporateInquiry.deleteMany({ where: { id } });
    await db.privacyErasure.deleteMany({ where: { targetId: id } });
    await db.privacyAudit.deleteMany({ where: { targetId: id } });
    await db.$disconnect(); await container.deleteIfExists();
  }
});
