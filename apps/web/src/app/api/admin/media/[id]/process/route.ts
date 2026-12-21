import { getCurrentUser } from '@/server/auth';
import { prisma } from '@/server/db';
import { submissionOriginAllowed } from '@/lib/submission-origin';
import { withImageJob } from '@/server/image-processing';
import { processExistingImage, uploadError } from '@/server/image-upload';
import { UploadRejected } from '@/server/bounded-upload';
import { mediaId } from '@/lib/media-images';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getCurrentUser()) return new Response(null, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  try {
    if (!submissionOriginAllowed(request)) throw new UploadRejected(403);
    const { id } = await params;
    if (!mediaId(`/api/media/${id}`)) throw new UploadRejected(404);
    return await withImageJob(async directory => Response.json(await processExistingImage(prisma, id, directory, request.signal), { headers: { 'Cache-Control': 'no-store' } }));
  } catch (error) { return uploadError(error, 'processing'); }
}
