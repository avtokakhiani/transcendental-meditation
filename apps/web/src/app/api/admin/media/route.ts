import { Readable } from 'node:stream';
import { getCurrentUser } from '@/server/auth';
import { prisma } from '@/server/db';
import { boundedUploadForm, UploadRejected } from '@/server/bounded-upload';
import { withOriginalUpload, stageOriginalStream } from '@/server/image-processing';
import { MAX_IMAGE_BYTES } from '@/server/storage';
import { type UploadTrace, finishImageUpload, processUploadedImage, uploadError } from '@/server/image-upload';
import { after } from 'next/server';
import { submissionOriginAllowed } from '@/lib/submission-origin';

/** The legacy multipart upload keeps its existing eight MiB original-file limit. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: 'ავტორიზაცია საჭიროა' }, { status: 401 });
  const trace: UploadTrace = { stage: 'origin' };
  try {
    if (!submissionOriginAllowed(request)) throw new UploadRejected(403);
    trace.stage = 'admission';
    return await withOriginalUpload(async directory => {
      trace.stage = 'staging';
      const form = await boundedUploadForm(request, MAX_IMAGE_BYTES + 64 * 1024);
      const file = form.get('file');
      if (!(file instanceof File)) throw new UploadRejected(400);
      if (file.size > MAX_IMAGE_BYTES) throw new UploadRejected(413);
      await stageOriginalStream(Readable.fromWeb(file.stream() as import('node:stream/web').ReadableStream), directory, request.signal);
      const result = await finishImageUpload(prisma, directory, file.name, user.id, 'detail', request.signal, trace);
      if (result.canProcess) after(() => processUploadedImage(prisma, result.id));
      return Response.json(result, { status: 201 });
    });
  } catch (error) {
    return uploadError(error, 'multipart', request, trace);
  }
}
