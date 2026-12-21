import { prisma } from '@/server/db';
import { findMedia } from '@/server/services/media';
import { mediaResponse } from '@/server/media-response';
import { mediaId, parseImageManifest, renditionName } from '@/lib/media-images';

/** Legacy bytes stay immutable; only newly accepted TIFFs have a fixed browser display default. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mediaId(`/api/media/${id}`)) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const media = await findMedia(prisma, id);
  if (!media) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const manifest = parseImageManifest(media.imageManifest);
  const defaultBlob = media.contentType === 'image/tiff' && media.imageState === 'ready' && manifest?.variants.some(variant => manifest.defaultBlob === renditionName(id, variant.key)) ? manifest.defaultBlob : undefined;
  if (media.contentType === 'image/tiff' && !defaultBlob) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#f8f5ea"/><text x="600" y="400" text-anchor="middle" fill="#4a3352" font-size="32">სურათის ვებვერსია მზადდება</text></svg>';
    return new Response(request.method === 'HEAD' ? null : svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
  }
  return mediaResponse(request, defaultBlob ?? media.blobName, defaultBlob ? 'image/webp' : media.contentType);
}
export const HEAD = GET;
