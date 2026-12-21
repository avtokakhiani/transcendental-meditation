import { getCurrentUser } from '@/server/auth';
import { prisma } from '@/server/db';
import { findMedia } from '@/server/services/media';
import { mediaResponse } from '@/server/media-response';
import { mediaId } from '@/lib/media-images';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getCurrentUser()) return new Response(null, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const { id } = await params;
  if (!mediaId(`/api/media/${id}`)) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const row = await findMedia(prisma, id);
  if (!row) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return mediaResponse(request, row.blobName, row.contentType, row.originalName);
}
export const HEAD = GET;
