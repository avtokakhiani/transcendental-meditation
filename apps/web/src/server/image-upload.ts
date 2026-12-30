import path from 'node:path';
import { stat } from 'node:fs/promises';
import type { PrismaClient } from '@/generated/prisma/client';
import { cloudflareImageEligible, parseImageManifest, renditionName } from '@/lib/media-images';
import { cloudflareImagesConfigured } from './cloudflare-images';
import { buildBlobName, isAllowedImageType, openMediaBlob, uploadImageFile } from './storage';
import { ImageAdmissionRejected, processImage, stageImageStream, renditionInputLimit, inspectOriginalImage, canProcessInApplication, withImageJob, ImageProcessingOfflineRequired } from './image-processing';
import { UploadRejected } from './bounded-upload';

export interface UploadTrace {
  stage: 'origin' | 'admission' | 'staging' | 'inspection' | 'blob' | 'database' | 'response';
}

export async function finishImageUpload(db: PrismaClient, directory: string, originalName: string, uploadedById: string, purpose: 'detail' | 'auto', signal: AbortSignal | undefined, trace: UploadTrace) {
  trace.stage = 'inspection';
  const result = await inspectOriginalImage(directory, purpose, signal);
  if (!isAllowedImageType(result.contentType)) throw new UploadRejected(415);
  const input = path.join(directory, 'input'), byteSize = (await stat(input)).size;
  const id = crypto.randomUUID(), blobName = buildBlobName(result.contentType);
  const name = originalName.replace(/[\r\n\0]/g, '').slice(0, 260) || 'image';
  const edge = cloudflareImagesConfigured() && cloudflareImageEligible(result.manifest, { contentType: result.contentType, originalName: name, byteSize });
  trace.stage = 'blob';
  await uploadImageFile(blobName, input, result.contentType, result.manifest.originalSha256, byteSize);
  trace.stage = 'database';
  const row = await db.media.create({ data: { id, blobName, contentType: result.contentType,
    byteSize, originalName: name, uploadedById,
    imageState: edge ? 'edge' : 'pending', imageManifest: JSON.stringify(result.manifest) }, select: { id: true } });
  trace.stage = 'response';
  return { id: row.id, url: `/api/media/${row.id}`, image: result.manifest,
    canProcess: !edge && result.eligible && canProcessInApplication(), renditionState: edge ? 'edge' as const : 'pending' as const };
}

/** Called only after a successful authenticated upload response, never by public delivery. */
export async function processUploadedImage(db: PrismaClient, id: string) {
  try { await withImageJob(directory => processExistingImage(db, id, directory, undefined, true)); }
  catch { await db.media.updateMany({ where: { id, imageState: 'pending' }, data: { imageState: 'failed' } }).catch(() => {}); }
}

export type ImageStorage = Pick<typeof import('./storage'),'openMediaBlob'|'uploadImageFile'>;
const defaultStorage:ImageStorage={openMediaBlob,uploadImageFile};
async function publishRenditions(db: PrismaClient, id: string, directory: string, result: Awaited<ReturnType<typeof processImage>>,storage=defaultStorage, signal?:AbortSignal) {
  for (const variant of result.manifest.variants) {
    signal?.throwIfAborted();
    await storage.uploadImageFile(renditionName(id, variant.key), path.join(directory, `${variant.key}.webp`), 'image/webp', variant.sha256, variant.bytes, undefined, signal);
  }
  if (result.contentType === 'image/tiff') result.manifest.defaultBlob = renditionName(id, result.manifest.variants[result.manifest.variants.length - 1]!.key);
  signal?.throwIfAborted();
  const updated = await db.media.updateMany({ where: { id, OR: [{ imageState: null }, { imageState: 'pending' }, { imageState: 'failed' }, { imageState: 'deferred' }, { imageState: 'edge' }, { imageState: 'processing' }, { imageState: 'offline-processing' }] },
    data: { imageManifest: JSON.stringify(result.manifest), imageState: 'ready' } });
  if (!updated.count) {
    const current = await db.media.findUnique({ where: { id }, select: { imageManifest: true } });
    const existing = parseImageManifest(current?.imageManifest);
    if (!existing || existing.originalSha256 !== result.manifest.originalSha256 || existing.profile !== result.manifest.profile) throw new UploadRejected(409);
  }
}

/** Additive and resumable: ready manifests and original blobs are never overwritten. */
export async function processExistingImage(db: PrismaClient, id: string, directory: string, signal?: AbortSignal, freshUpload = false,storage=defaultStorage, preferEdge = false) {
  const row = await db.media.findUnique({ where: { id } });
  if (!row) throw new UploadRejected(404);
  const previous = parseImageManifest(row.imageManifest);
  if (row.imageState === 'ready' && previous) return { id, skipped: true };
  if (row.imageState === 'ready' || row.imageManifest && !previous) throw new UploadRejected(422);
  if (!freshUpload && row.imageState === 'pending' && Date.now() - row.createdAt.getTime() < 5 * 60_000) throw new UploadRejected(429);
  const original = await storage.openMediaBlob(row.blobName, signal);
  if (!original) throw new UploadRejected(404);
  if (!original.properties.contentLength || original.properties.contentLength > renditionInputLimit()) throw new UploadRejected(413);
  const download = await original.download();
  if (!download.readableStreamBody) throw new UploadRejected(503);
  await stageImageStream(download.readableStreamBody, directory, signal ? AbortSignal.any([signal, AbortSignal.timeout(60_000)]) : AbortSignal.timeout(60_000));
  const inspection = await inspectOriginalImage(directory, previous?.profile === 'photo' ? 'auto' : 'detail', signal);
  if (preferEdge && cloudflareImageEligible(inspection.manifest, row)) {
    if (inspection.contentType !== row.contentType || previous && previous.originalSha256 !== inspection.manifest.originalSha256) throw new UploadRejected(422);
    signal?.throwIfAborted();
    const updated = await db.media.updateMany({ where: { id, imageState: 'processing' }, data: {
      imageState: 'edge', imageManifest: JSON.stringify(inspection.manifest),
    } });
    if (!updated.count) throw new UploadRejected(409);
    return { id, skipped: true, edge: true } as const;
  }
  if (!inspection.eligible && renditionInputLimit() <= 4 * 1024 * 1024) throw new UploadRejected(422);
  // TIFF cannot fall back to a browser-readable original. Defer conversions that
  // cannot retain a native-resolution display within the existing output bounds.
  if (inspection.contentType === 'image/tiff' && (inspection.manifest.width > 3840 || inspection.manifest.height > 4096)) throw new UploadRejected(422);
  const result = await processImage(directory, previous?.profile === 'photo' ? 'auto' : 'detail', signal);
  if (result.contentType !== row.contentType) throw new UploadRejected(422);
  if (previous && previous.originalSha256 !== result.manifest.originalSha256) throw new UploadRejected(422);
  await publishRenditions(db, id, directory, result,storage,signal);
  return { id, skipped: false, peakRss: result.peakRss, originalSha256: result.manifest.originalSha256,
    profile: result.manifest.profile, variants: result.manifest.variants };
}

export function uploadError(error: unknown, context: 'original' | 'multipart' | 'processing' = 'original', request?: Request, trace?: UploadTrace) {
  if (error instanceof ImageProcessingOfflineRequired) return Response.json({ error: 'საიტზე სურათების დამუშავება გამორთულია რესურსების დასაცავად. გამოიყენეთ ადმინისტრატორის მიერ კონტროლირებული ოფლაინ დამუშავება. მოამზადეთ სტატიკური 8-ბიტიანი JPEG, PNG ან WebP: მაქსიმუმ 4 MiB, 2 მილიონი პიქსელი და 2048 პიქსელი თითოეულ გვერდზე. არსებული ორიგინალები არ შეცვალოთ.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  const status = error instanceof UploadRejected ? error.status : 503;
  let requestId: string | undefined;
  if (request && trace) {
    const key = request.headers.get('x-ms-middleware-request-id') ?? request.headers.get('x-arr-log-id');
    requestId = key && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(key) ? key : crypto.randomUUID();
    const admission = error instanceof ImageAdmissionRejected ? error : undefined;
    const code = (error as { code?: unknown } | null)?.code;
    const allowed = ['ENOSPC', 'EACCES', 'ENOENT', 'ENOMEM', 'ETIMEDOUT', 'ECONNRESET',
      'AuthorizationPermissionMismatch', 'AuthenticationFailed', 'ContainerNotFound', 'P2002', 'P2024'];
    const errorCode = admission?.resource ?? (typeof code === 'string' && allowed.includes(code)
      ? code : error instanceof UploadRejected ? 'rejected' : 'unexpected');
    console.warn(JSON.stringify({
      requestId, stage: trace.stage, errorCode, status,
      ...(admission?.resource.startsWith('memory') && { availableMemoryMiB: admission.availableMiB, requiredMemoryMiB: admission.requiredMiB }),
      ...(admission?.resource === 'temp-space' && { availableDiskMiB: admission.tempFreeMiB, requiredDiskMiB: admission.requiredMiB }),
    }));
  }
  const messages: Record<number, string> = {
    400: 'ატვირთვის მოთხოვნა არასწორია.', 403: 'ატვირთვის წყარო დაუშვებელია.', 408: 'ატვირთვის დრო ამოიწურა. სცადეთ ხელახლა.',
    413: 'ფაილი არ უნდა აღემატებოდეს 4 MiB-ს. წინასწარ შეამცირეთ სურათი თქვენს კომპიუტერში; არსებული ორიგინალი შეინახეთ.', 415: 'გამოიყენეთ სტატიკური 8-ბიტიანი JPEG, PNG ან WebP. სხვა ფორმატი წინასწარ გადააკეთეთ თქვენს კომპიუტერში; ორიგინალი შეინახეთ.',
    422: 'სურათი ვერ დამუშავდა უსაფრთხო ლიმიტებში. თქვენს კომპიუტერში მოამზადეთ სტატიკური 8-ბიტიანი JPEG, PNG ან WebP: მაქსიმუმ 4 MiB, 2 მილიონი პიქსელი და 2048 პიქსელი თითოეულ გვერდზე. რთული სურათი წინასწარ შეამცირეთ; არსებული ორიგინალი შეინახეთ.',
    429: 'სხვა სურათი მუშავდება. სცადეთ ცოტა ხანში.', 503: 'სურათის დამუშავება დროებით მიუწვდომელია.',
  };
  if (context !== 'processing') {
    messages[413] = `ფაილი არ უნდა აღემატებოდეს ${context === 'multipart' ? 8 : 64} MiB-ს.`;
    messages[415] = 'დაუშვებელი გამოსახულების ფორმატი. გამოიყენეთ JPEG, PNG, WebP, GIF ან ერთგვერდიანი TIFF.';
    messages[422] = 'ფაილი ვერ დადასტურდა უსაფრთხო ატვირთვისთვის. შეამოწმეთ ფორმატი, ზომები და ფაილის მთლიანობა.';
    messages[503] = 'სურათის ატვირთვა დროებით მიუწვდომელია. სცადეთ მოგვიანებით.';
  }
  return Response.json({ error: messages[status] ?? messages[503] }, { status, headers: { 'Cache-Control': 'no-store', ...(requestId ? { 'X-Request-Id': requestId } : {}), ...(status === 429 || status === 503 ? { 'Retry-After': '3' } : {}) } });
}
