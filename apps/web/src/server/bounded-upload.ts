export class UploadRejected extends Error {
  constructor(public status: number) { super('Upload request rejected'); }
}
/** Limit actual streamed bytes before multipart parsing, including chunked bodies. */
export async function boundedUploadForm(request: Request, maximum: number) {
  const origin = process.env.NODE_ENV === 'production' ? process.env.SITE_URL : new URL(request.url).origin;
  if (!origin || request.headers.get('origin') !== origin) throw new UploadRejected(403);
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data;')) throw new UploadRejected(415);
  const length = request.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > maximum)) throw new UploadRejected(413);
  const reader = request.body?.getReader();
  if (!reader) throw new UploadRejected(400);
  const chunks: Uint8Array[] = []; let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > maximum) { await reader.cancel(); throw new UploadRejected(413); }
      chunks.push(value);
    }
    return await new Response(new Uint8Array(Buffer.concat(chunks)), { headers: { 'content-type': request.headers.get('content-type')! } }).formData();
  } catch (error) { if (error instanceof UploadRejected) throw error; throw new UploadRejected(400); }
  finally { reader.releaseLock(); }
}
