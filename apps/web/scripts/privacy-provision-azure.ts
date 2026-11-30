import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { AzureCliCredential } from '@azure/identity';
import { BlobServiceClient } from '@azure/storage-blob';
import { azureBlobClient } from '../src/server/azure-storage-client';
import { createAzurePrivacyStore, provisionAzurePrivacyStore } from '../src/server/privacy-azure';
import type { ErasureEntry } from '../src/server/privacy-files';

// Operator tool, excluded from releases. Never called by application startup.
async function main() {
  const file = process.argv.find(arg => arg.startsWith('--import='))?.slice(9);
  const empty = process.argv.includes('--initialize-empty-after-prior-history-review');
  const verify = process.argv.includes('--verify-only');
  assert(Number(Boolean(file)) + Number(empty) + Number(verify) === 1, 'Choose a reconciled import, reviewed empty initialization, OR read-only verification');
  const account = process.env.PRIVACY_AZURE_STORAGE_ACCOUNT, id = process.env.PRIVACY_AZURE_STORE_ID;
  const mediaAccount = process.env.AZURE_STORAGE_ACCOUNT;
  assert(account && /^[a-z0-9]{3,24}$/.test(account) && mediaAccount && /^[a-z0-9]{3,24}$/.test(mediaAccount)
    && id && account.toLowerCase() !== mediaAccount.toLowerCase(), 'Independent privacy/media accounts and recorded store ID required');
  let entries: ErasureEntry[] = [];
  if (file) { assert(path.isAbsolute(file)); entries = JSON.parse(await readFile(file, 'utf8')); assert(Array.isArray(entries)); }
  // Explicit operator-only CLI authentication; application clients remain managed-identity-only.
  const client = process.argv.includes('--azure-cli-operator')
    ? new BlobServiceClient(`https://${account}.blob.core.windows.net`, new AzureCliCredential({ tenantId: process.env.AZURE_TENANT_ID }))
    : azureBlobClient(account, process.env.PRIVACY_AZURE_STORAGE_CONNECTION_STRING);
  const container = client
    .getContainerClient(process.env.PRIVACY_AZURE_STORAGE_CONTAINER || 'privacy-state');
  assert(await container.exists(), 'Operator must provision a private container first');
  const properties = await container.getProperties();
  assert(!properties.blobPublicAccess, 'Privacy container must not permit anonymous access');
  if (verify) {
    console.log(JSON.stringify(await createAzurePrivacyStore(container, id, Number(process.env.PRIVACY_AZURE_MIN_GENERATION || 0)).checkpoint()));
    return;
  }
  await provisionAzurePrivacyStore(container, id, entries);
  console.log('Provisioned reconciled ledger with conditional create; record its identity/checkpoint privately.');
}
main().catch(() => { console.error('Privacy state operation failed; no overwrite or empty fallback attempted.'); process.exitCode = 1; });
