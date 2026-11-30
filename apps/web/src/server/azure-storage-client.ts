import { ManagedIdentityCredential } from '@azure/identity';
import { BlobServiceClient } from '@azure/storage-blob';

/** Production uses only the assigned identity; local emulators use an explicit connection. */
export function azureBlobClient(account: string, connectionString?: string) {
  if (connectionString) {
    if (process.env.NODE_ENV === 'production') throw new Error('Production Blob access requires managed identity');
    return BlobServiceClient.fromConnectionString(connectionString);
  }
  if (!/^[a-z0-9]{3,24}$/.test(account)) throw new Error('Invalid Azure storage account');
  return new BlobServiceClient(`https://${account}.blob.core.windows.net`,
    new ManagedIdentityCredential(process.env.AZURE_CLIENT_ID ? { clientId: process.env.AZURE_CLIENT_ID } : {}));
}
