import { Readable } from 'node:stream';
import { openMediaBlob } from './storage';

export async function mediaResponse(request: Request, blobName: string, contentType: string, originalName?: string) {
  try { return await streamMediaResponse(request, blobName, contentType, originalName); }
  catch { return new Response('Unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}

async function streamMediaResponse(request: Request, blobName: string, contentType: string, originalName?: string) {
  const blob = await openMediaBlob(blobName, request.signal,
    request.method === 'GET' && !request.headers.has('if-none-match'));
  if (!blob) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const headers = new Headers({ 'Content-Type': contentType, 'X-Content-Type-Options': 'nosniff',
    'Cache-Control': originalName !== undefined ? 'private, no-store' : 'public, max-age=31536000, immutable' });
  const etag = blob.properties.etag!;
  headers.set('ETag', etag);
  if (blob.properties.lastModified) headers.set('Last-Modified', blob.properties.lastModified.toUTCString());
  if (originalName !== undefined) headers.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(originalName).replace(/['()*]/g, c => `%${c.charCodeAt(0).toString(16)}`)}`);
  if (originalName === undefined && request.headers.get('if-none-match')?.split(',').some(value => value.trim() === '*' || value.trim().replace(/^W\//, '') === etag)) {
    return new Response(null, { status: 304, headers });
  }
  headers.set('Content-Length', String(blob.properties.contentLength));
  if (request.method === 'HEAD') return new Response(null, { headers });
  const data = await blob.download();
  if (!data.readableStreamBody) return new Response('Unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  return new Response(Readable.toWeb(data.readableStreamBody as Readable) as ReadableStream, { headers });
}
