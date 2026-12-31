import { createHash, randomUUID } from 'node:crypto';
import type { ContainerClient } from '@azure/storage-blob';
import { PRIVACY_LOG_DAYS } from '@/lib/privacy-retention';
import { mergePrivacyEntry, type ErasureEntry } from './privacy-journal';
import { azureBlobClient } from './azure-storage-client';

export const AZURE_LEDGER = 'erasures/ledger-v1.json';
type Ledger = { version: 1; storeId: string; generation: number; entries: Record<string, ErasureEntry>; sha256: string };
const digest = (entries: Ledger['entries']) => createHash('sha256').update(JSON.stringify(entries)).digest('hex');
const key = (entry: ErasureEntry) => `${entry.scope}-${entry.targetId}`;
function validateEntry(value: unknown): asserts value is ErasureEntry {
  if (!value || typeof value !== 'object') throw new Error('Invalid erasure entry');
  const e = value as ErasureEntry;
  if (!['registration', 'corporate'].includes(e.scope) || !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(e.targetId)
    || !Number.isFinite(Date.parse(e.deletedAt))) throw new Error('Invalid erasure entry');
  if (e.externalEmailIds !== undefined && (!Array.isArray(e.externalEmailIds) || e.externalEmailIds.length > 8
    || !e.externalEmailIds.every(id => typeof id === 'string' && /^[\w-]{1,100}$/.test(id)))) throw new Error('Invalid erasure receipts');
  if (e.kind !== undefined && e.kind !== 'withdrawal') throw new Error('Invalid privacy journal kind');
  if (Object.keys(e).some(k => !['scope', 'targetId', 'deletedAt', 'externalEmailIds', 'kind'].includes(k))) throw new Error('Unexpected private journal fields');
}
function encode(storeId: string, generation: number, entries: Ledger['entries']): Ledger {
  return { version: 1, storeId, generation, entries, sha256: digest(entries) };
}
const conflict = (e: unknown) => !!e && typeof e === 'object' && 'statusCode' in e && e.statusCode === 412;

/** One manifest makes a partial object listing impossible. Every mutation is an ETag compare-and-swap. */
export function createAzurePrivacyStore(container: ContainerClient, storeId: string, minimumGeneration = 0) {
  if (!/^[a-f\d-]{36}$/i.test(storeId) || !Number.isSafeInteger(minimumGeneration) || minimumGeneration < 0) throw new Error('Invalid privacy store identity/checkpoint');
  const blob = container.getBlockBlobClient(AZURE_LEDGER);
  async function assertPrivate(abortSignal?: AbortSignal) {
    if ((await container.getProperties({ abortSignal })).blobPublicAccess) throw new Error('Privacy state container must remain private');
  }
  async function read() {
    await assertPrivate();
    const properties = await blob.getProperties(); // 404 is an error, never an empty ledger.
    if (!properties.etag || (properties.contentLength ?? 0) > 4 * 1024 * 1024) throw new Error('Invalid privacy manifest');
    const bytes = await blob.downloadToBuffer(0, undefined, { conditions: { ifMatch: properties.etag } });
    const value = JSON.parse(bytes.toString('utf8')) as Ledger;
    if (value.version !== 1 || value.storeId !== storeId || !Number.isSafeInteger(value.generation)
      || value.generation < minimumGeneration || !value.entries || typeof value.entries !== 'object' || Array.isArray(value.entries)
      || value.sha256 !== digest(value.entries)) throw new Error('Privacy store identity, integrity or checkpoint mismatch');
    for (const [name, entry] of Object.entries(value.entries)) { validateEntry(entry); if (key(entry) !== name) throw new Error('Privacy entry identity mismatch'); }
    return { value, etag: properties.etag };
  }
  async function mutate(change: (entries: Ledger['entries']) => boolean) {
    for (let attempt = 0; attempt < 12; attempt++) {
      try {
        const { value, etag } = await read();
        if (!change(value.entries)) return;
        const data = Buffer.from(JSON.stringify(encode(storeId, value.generation + 1, value.entries)));
        if (data.length > 4 * 1024 * 1024) throw new Error('Privacy manifest capacity requires operator review');
        await blob.uploadData(data, { conditions: { ifMatch: etag }, blobHTTPHeaders: { blobContentType: 'application/json', blobCacheControl: 'no-store' } });
        return;
      } catch (error) { if (!conflict(error)) throw error; }
    }
    throw new Error('Privacy journal contention; retry without confirming erasure');
  }
  return {
    async read() { return Object.values((await read()).value.entries); },
    async checkpoint() { const { value } = await read(); return { storeId: value.storeId, generation: value.generation, sha256: value.sha256, entries: Object.keys(value.entries).length }; },
    async append(entry: ErasureEntry) {
      validateEntry(entry);
      await mutate(entries => {
        const existing = entries[key(entry)];
        if (!existing) { entries[key(entry)] = { ...entry }; return true; }
        const merged = mergePrivacyEntry(existing, entry);
        if (merged === existing) return false;
        entries[key(entry)] = merged; return true;
      });
    },
    async prune(now = new Date()) {
      const cutoff = now.getTime() - PRIVACY_LOG_DAYS * 86400000;
      await mutate(entries => { let changed = false; for (const [name, e] of Object.entries(entries)) if (Date.parse(e.deletedAt) <= cutoff) { delete entries[name]; changed = true; } return changed; });
      for await (const object of container.listBlobsFlat({ prefix: 'logs/' })) {
        const day = /^logs\/learntm-(\d{4}-\d{2}-\d{2})\//.exec(object.name)?.[1];
        if (day && Date.parse(`${day}T00:00:00Z`) <= cutoff) await container.getBlobClient(object.name).deleteIfExists({ conditions: { ifMatch: object.properties.etag } });
      }
      return { activeErasureEntries: Object.keys((await read()).value.entries).length };
    },
    async log(record: Record<string, unknown>, now: Date, abortSignal?: AbortSignal) {
      await assertPrivate(abortSignal);
      const name = `logs/learntm-${now.toISOString().slice(0, 10)}/${now.getTime()}-${randomUUID()}.json`;
      await container.getBlockBlobClient(name).uploadData(Buffer.from(JSON.stringify(record)), {
        abortSignal,
        conditions: { ifNoneMatch: '*' }, blobHTTPHeaders: { blobContentType: 'application/json', blobCacheControl: 'no-store' },
      });
    },
  };
}

/** Operator-only provisioning. Caller must reconcile/import the complete current ledger first. */
export async function provisionAzurePrivacyStore(container: ContainerClient, storeId: string, entries: ErasureEntry[]) {
  createAzurePrivacyStore(container, storeId);
  if ((await container.getProperties()).blobPublicAccess) throw new Error('Privacy state container must be private');
  const values: Ledger['entries'] = {};
  for (const entry of entries) { validateEntry(entry); if (values[key(entry)]) throw new Error('Duplicate imported erasure'); values[key(entry)] = entry; }
  const data = Buffer.from(JSON.stringify(encode(storeId, 0, values)));
  if (data.length > 4 * 1024 * 1024) throw new Error('Privacy manifest capacity requires operator review');
  await container.getBlockBlobClient(AZURE_LEDGER).uploadData(data, {
    conditions: { ifNoneMatch: '*' }, blobHTTPHeaders: { blobContentType: 'application/json', blobCacheControl: 'no-store' },
  });
}

export function azurePrivacyEnabled() {
  const backend = process.env.PRIVACY_STORAGE_BACKEND;
  if (backend && !['filesystem', 'azure-blob'].includes(backend)) throw new Error('Unsupported privacy backend; do not silently switch ledgers');
  return backend === 'azure-blob';
}
let cachedStore: { signature: string; store: ReturnType<typeof createAzurePrivacyStore> } | undefined;
export function azurePrivacyStore() {
  const account = process.env.PRIVACY_AZURE_STORAGE_ACCOUNT, id = process.env.PRIVACY_AZURE_STORE_ID;
  if (!account || !id || account.toLowerCase() === process.env.AZURE_STORAGE_ACCOUNT?.toLowerCase()) throw new Error('Privacy state requires an independent account and verified store identity');
  const signature = createHash('sha256').update(JSON.stringify([account, id, process.env.PRIVACY_AZURE_STORAGE_CONTAINER,
    process.env.PRIVACY_AZURE_MIN_GENERATION, process.env.PRIVACY_AZURE_STORAGE_CONNECTION_STRING, process.env.AZURE_CLIENT_ID, process.env.NODE_ENV])).digest('hex');
  if (cachedStore?.signature === signature) return cachedStore.store;
  const container = azureBlobClient(account, process.env.PRIVACY_AZURE_STORAGE_CONNECTION_STRING)
    .getContainerClient(process.env.PRIVACY_AZURE_STORAGE_CONTAINER || 'privacy-state');
  const store = createAzurePrivacyStore(container, id, Number(process.env.PRIVACY_AZURE_MIN_GENERATION || 0));
  cachedStore = { signature, store };
  return store;
}
