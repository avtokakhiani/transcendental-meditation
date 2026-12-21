import { prisma } from '@/server/db';
import { mediaId, parseImageManifest, renditionName } from '@/lib/media-images';
import { mediaResponse } from '@/server/media-response';

/** Reads prepared files only. Unknown dimensions never invoke a decoder. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string; version: string; file: string }> }) {
  const { id, version, file } = await params;
  const key = /^(\d{1,4})\.webp$/.exec(file)?.[1];
  const missing = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  if (!mediaId(`/api/media/${id}`) || version !== 'v1' || !key) return missing();
  const row = await prisma.media.findUnique({ where: { id }, select: { imageManifest: true, imageState: true } });
  const image = parseImageManifest(row?.imageManifest);
  if (!image || row?.imageState !== 'ready' || !image.variants.some(variant => String(variant.key) === key)) return missing();
  return mediaResponse(request, renditionName(id, Number(key)), 'image/webp');
}
export const HEAD = GET;
