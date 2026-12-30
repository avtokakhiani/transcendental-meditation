import { getCurrentUser } from '@/server/auth';
import { prisma } from '@/server/db';
import { stageOriginalRequest, withOriginalUpload } from '@/server/image-processing';
import { type UploadTrace, finishImageUpload, processUploadedImage, uploadError } from '@/server/image-upload';
import { after } from 'next/server';
import { submissionOriginAllowed } from '@/lib/submission-origin';
import { UploadRejected } from '@/server/bounded-upload';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: 'ავტორიზაცია საჭიროა' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const trace: UploadTrace = { stage: 'origin' };
  try {
    if (!submissionOriginAllowed(request)) throw new UploadRejected(403);
    trace.stage = 'admission';
    return await withOriginalUpload(async directory => {
      trace.stage = 'staging';
      await stageOriginalRequest(request, directory);
      let name: string;
      try { name = decodeURIComponent(request.headers.get('x-upload-filename') ?? 'image'); } catch { throw new UploadRejected(400); }
      const result = await finishImageUpload(prisma, directory, name, user.id, request.headers.get('x-image-purpose') === 'auto' ? 'auto' : 'detail', request.signal, trace);
      if (result.canProcess) after(() => processUploadedImage(prisma, result.id));
      return Response.json(result, { status: 201, headers: { 'Cache-Control': 'no-store' } });
    });
  } catch (error) {
    return uploadError(error, 'original', request, trace);
  }
}
