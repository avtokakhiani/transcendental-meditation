import { BlobServiceClient, type ContainerClient } from '@azure/storage-blob';
import { env } from '@/env';
import { azureBlobClient } from './azure-storage-client';

/** Validated uploads. TIFF receives a fixed WebP display rendition. */
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/tiff'] as const;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const EXTENSIONS: Record<(typeof ALLOWED_IMAGE_TYPES)[number], string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/tiff': 'tiff',
};

let cachedClient: BlobServiceClient | null = null;
let containerReady = false;

function getClient(): BlobServiceClient {
  if (cachedClient !== null) return cachedClient;

  cachedClient = azureBlobClient(env.AZURE_STORAGE_ACCOUNT, env.AZURE_STORAGE_CONNECTION_STRING);
  return cachedClient;
}

/** Read-only dependency probe; never provisions a container or changes media. */
export async function verifyMediaContainer(): Promise<void> {
  const properties = await getClient().getContainerClient(env.AZURE_STORAGE_CONTAINER).getProperties();
  if (properties.blobPublicAccess) throw new Error('Media container must remain private');
}

async function getContainer() {
  const container = getClient().getContainerClient(env.AZURE_STORAGE_CONTAINER);
  // Private even though the images are public: everything is served through /api/media so the
  // storage account never has to allow anonymous access.
  if (!containerReady) {
    if (process.env.NODE_ENV === 'production') {
      if (!(await container.exists())) throw new Error('Production media container must be provisioned');
      if ((await container.getProperties()).blobPublicAccess) throw new Error('Production media container must be private');
    } else await container.createIfNotExists();
    containerReady = true;
  }
  return container;
}

export function isAllowedImageType(type: string): type is (typeof ALLOWED_IMAGE_TYPES)[number] {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(type);
}

/** Prefixed by year/month so the container stays browsable in Azure Storage Explorer. */
export function buildBlobName(contentType: (typeof ALLOWED_IMAGE_TYPES)[number]): string {
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${now.getUTCFullYear()}/${month}/${crypto.randomUUID()}.${EXTENSIONS[contentType]}`;
}

export async function uploadBlob(blobName: string, data: Buffer, contentType: string): Promise<void> {
  const container = await getContainer();
  await container.getBlockBlobClient(blobName).uploadData(data, {
    blobHTTPHeaders: { blobContentType: contentType },
  });
}

export async function deleteBlob(blobName: string): Promise<void> {
  const container = await getContainer();
  await container.getBlockBlobClient(blobName).deleteIfExists();
}

export async function downloadBlob(blobName: string): Promise<Buffer | null> {
  const container = await getContainer();
  const blob = container.getBlockBlobClient(blobName);
  if (!(await blob.exists())) return null;
  return blob.downloadToBuffer();
}

/** File-backed SDK upload uses bounded blocks rather than a whole-file Buffer. */
export async function uploadImageFile(blobName: string, file: string, contentType: string, sha256: string, byteSize: number, container?:ContainerClient, signal?:AbortSignal) {
  const blob = (container??await getContainer()).getBlockBlobClient(blobName);
  const abortSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(60_000)]) : AbortSignal.timeout(60_000);
  try {
    await blob.uploadFile(file, { blockSize: 4 * 1024 * 1024, maxSingleShotSize: 4 * 1024 * 1024, concurrency: 1,
      abortSignal, conditions: { ifNoneMatch: '*' }, metadata: { sha256 },
      blobHTTPHeaders: { blobContentType: contentType, blobCacheControl: 'public, max-age=31536000, immutable' } });
  } catch (error) {
    if ((error as { statusCode?: number }).statusCode !== 412 && (error as { statusCode?: number }).statusCode !== 409) throw error;
    const existing = await blob.getProperties({ abortSignal });
    if (existing.metadata?.sha256 !== sha256 || existing.contentLength !== byteSize || existing.contentType !== contentType) throw new Error('Immutable media collision', { cause: error });
  }
}

export async function openMediaBlob(blobName: string, signal?: AbortSignal, streamFirst = false, container?:ContainerClient) {
  signal = signal ? AbortSignal.any([signal, AbortSignal.timeout(60_000)]) : AbortSignal.timeout(60_000);
  const blob = (container??await getContainer()).getBlockBlobClient(blobName);
  try {
    // An unconditional public GET needs the bytes and their headers from one
    // response. HEAD/conditional reads and backfill retain metadata-first access.
    if (streamFirst) {
      const data = await blob.download(0, undefined, { abortSignal: signal });
      return { properties: data, download: async () => data };
    }
    const properties = await blob.getProperties({ abortSignal: signal }); return { properties,
    download: () => blob.download(0, undefined, { abortSignal: signal, conditions: { ifMatch: properties.etag } }) }; }
  catch (error) { if ((error as { statusCode?: number }).statusCode === 404) return null; throw error; }
}
