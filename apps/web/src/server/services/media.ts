import type { PrismaClient } from '../../generated/prisma/client.ts';
import { adminPagination, adminPage, adminSearch } from '../../lib/admin-pagination';
import { cloudflareImageEligible, parseImageManifest, type MediaImages, type ImageManifest } from '../../lib/media-images';

/** Batch only referenced media, never the complete catalog or an external URL. */
export async function loadMediaImages(db: PrismaClient, sources: (string | null | undefined)[]): Promise<MediaImages> {
  const ids = [...new Set(sources.flatMap(source => [
    ...[...(source ?? '').matchAll(/\/api\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?![0-9a-f-])/gi)].map(match => match[1]!.toLowerCase()),
    // Structured article assets store mediaId rather than a delivery URL.
    ...[...(source ?? '').matchAll(/"mediaId"\s*:\s*"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})"/gi)].map(match => match[1]!.toLowerCase()),
  ]))];
  if (!ids.length) return {};
  const rows: { id: string; imageManifest: string | null; imageState: string | null; contentType: string; originalName: string; byteSize: number }[] = [];
  for (let offset = 0; offset < ids.length; offset += 128) rows.push(...await db.media.findMany({
    where: { id: { in: ids.slice(offset, offset + 128) } }, select: { id: true, imageManifest: true, imageState: true, contentType: true, originalName: true, byteSize: true },
  }));
  const images: MediaImages = {};
  for (const row of rows) {
    const image = parseImageManifest(row.imageManifest);
    if (image) images[row.id.toLowerCase()] = { ...image, originalContentType: row.contentType as ImageManifest['originalContentType'],
      variants: row.imageState === 'ready' ? image.variants : [], edgeEligible: cloudflareImageEligible(image, row) };
  }
  return images;
}

export function mediaUrl(id: string): string {
  return `/api/media/${id}`;
}

export async function recordMedia(
  db: PrismaClient,
  data: { blobName: string; contentType: string; byteSize: number; originalName: string; uploadedById: string },
): Promise<{ id: string; url: string }> {
  const row = await db.media.create({ data, select: { id: true } });
  return { id: row.id, url: mediaUrl(row.id) };
}

export async function findMedia(db: PrismaClient, id: string) {
  return db.media.findUnique({ where: { id }, select: { blobName: true, contentType: true, originalName: true, imageManifest: true, imageState: true } });
}

/** Existing editorial selectors need the complete catalog, including older assets. */
export async function listRecentMedia(db: PrismaClient, take?: number) {
  const rows = await db.media.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    ...(take === undefined ? {} : { take }),
    select: { id: true, originalName: true, byteSize: true, createdAt: true, imageManifest: true },
  });
  return rows.map(({ imageManifest, ...row }) => {
    const image = parseImageManifest(imageManifest);
    return { ...row, width: image?.width, height: image?.height, url: mediaUrl(row.id) };
  });
}

export async function searchMedia(db: PrismaClient, query?: string, requestedPage?: string) {
  const q = adminSearch(query);
  const where = q ? { OR: ['originalName', 'contentType', 'blobName'].map(field => ({ [field]: { contains: q } })) } : {};
  const pagination = adminPagination(await db.media.count({ where }), adminPage(requestedPage));
  const rows = await db.media.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: pagination.take, skip: pagination.skip,
    select: { id: true, originalName: true, contentType: true, byteSize: true, createdAt: true, imageState: true },
  });
  return { ...pagination, query: q, items: rows.map(row => ({ ...row, url: mediaUrl(row.id) })) };
}
