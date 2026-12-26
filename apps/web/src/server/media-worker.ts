import type { PrismaClient } from '@/generated/prisma/client';
import { cloudflareImageEligible, parseImageManifest } from '@/lib/media-images';
import { cloudflareImagesConfigured } from './cloudflare-images';
import { UploadRejected } from './bounded-upload';
import { ImageAdmissionRejected, ImageProcessingOfflineRequired, withImageJob } from './image-processing';
import { processExistingImage, type ImageStorage } from './image-upload';

function logSkip(reason: string, admission?: ImageAdmissionRejected) {
  console.warn(JSON.stringify({
    event: 'media-worker-skipped', reason,
    availableMiB: admission?.availableMiB ?? Math.floor(process.availableMemory() / 1024 / 1024),
    tempFreeMiB: admission?.tempFreeMiB,
  }));
}

/** Existing B1 is a single instance: the shared host lease excludes all Next
 * processes and the offline tool. SQL compare-and-set also protects each claim.
 * No encoding in startup, public delivery, or the successful upload response. */
export async function runMediaWorker(db: PrismaClient, storage?: ImageStorage, signal = AbortSignal.timeout(170_000)) {
  try {
    return await withImageJob(async directory => {
      signal.throwIfAborted();
      // After a process crash, give any orphaned native child time to exit before
      // reclaiming its claim. This exceeds both the 90s renderer ceiling and the
      // bounded per-encode sequence; no browser/startup readiness dependency.
      if (process.uptime() < 180 && await db.media.count({ where: { imageState: 'processing' } })) {
        logSkip('startup-processing-grace');
        return { state: 'waiting', interrupted: 0 };
      }
      // Owning the lease means no prior encoder on this host is still running.
      // A crash's interrupted claim is quarantined, not silently re-encoded.
      const interrupted = await db.media.updateMany({ where: { imageState: 'processing' }, data: { imageState: 'failed' } });
      const edgeEnabled = cloudflareImagesConfigured();
      const candidates = [{ imageState: 'pending' }, { imageState: null }, ...(!edgeEnabled ? [{ imageState: 'edge' }] : [])];
      const row = await db.media.findFirst({ where: { OR: candidates },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] });
      if (!row) return { state: 'idle', interrupted: interrupted.count };
      const claim = await db.media.updateMany({ where: { id: row.id, OR: candidates }, data: { imageState: 'processing' } });
      if (!claim.count) {
        logSkip('claim-lost');
        return { state: 'busy', interrupted: interrupted.count };
      }
      try {
        const manifest = parseImageManifest(row.imageManifest);
        // Inspected browser-readable originals do not need another Azure encode.
        if (edgeEnabled && cloudflareImageEligible(manifest, row)) {
          await db.media.updateMany({ where: { id: row.id, imageState: 'processing' }, data: { imageState: 'edge' } });
          return { state: 'edge', interrupted: interrupted.count };
        }
        // Header hints reject known out-of-envelope originals before downloading
        // or decoding. The existing inspector verifies depth/pages on other inputs.
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(row.contentType) || row.byteSize > 4 * 1024 * 1024
          || manifest && (manifest.animated || manifest.width > 2048 || manifest.height > 2048 || manifest.width * manifest.height > 2_000_000)) {
          await db.media.updateMany({ where: { id: row.id, imageState: 'processing' }, data: { imageState: 'deferred' } });
          return { state: 'deferred', interrupted: interrupted.count };
        }
        const result = await processExistingImage(db, row.id, directory, signal, true, storage, edgeEnabled);
        return { state: 'edge' in result && result.edge ? 'edge' : 'ready', interrupted: interrupted.count };
      } catch (error) {
        // No rendition is published until both children have completed. A
        // pre-child admission failure can safely leave the original pending.
        if (error instanceof ImageAdmissionRejected && error.resource === 'memory-before-child') {
          await db.media.updateMany({ where: { id: row.id, imageState: 'processing' }, data: { imageState: 'pending' } });
          logSkip(error.resource, error);
          return { state: 'waiting', interrupted: interrupted.count };
        }
        const state = error instanceof UploadRejected && [413, 415, 422].includes(error.status) ? 'deferred' : 'failed';
        await db.media.updateMany({ where: { id: row.id, imageState: 'processing' }, data: { imageState: state } });
        return { state, interrupted: interrupted.count };
      }
    }, { execution: 'server' });
  } catch (error) {
    // Admission failure leaves the durable pending record for the next natural
    // tick. No hot-loop retries, no repeated decoding of failed/deferred sources.
    if (error instanceof UploadRejected && [429, 503].includes(error.status)) {
      if (error instanceof ImageAdmissionRejected) logSkip(error.resource, error);
      else if (error instanceof ImageProcessingOfflineRequired) logSkip(process.platform !== 'linux' ? 'non-linux' : 'disabled');
      else logSkip(`rejected-${error.status}`);
      return { state: 'waiting', interrupted: 0 };
    }
    throw error;
  }
}
