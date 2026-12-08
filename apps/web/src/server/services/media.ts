import type { PrismaClient } from '../../generated/prisma/client.ts';
import { adminPagination, adminPage, adminSearch } from '../../lib/admin-pagination';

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
  return db.media.findUnique({ where: { id }, select: { blobName: true, contentType: true } });
}

/** Existing editorial selectors need the complete catalog, including older assets. */
export async function listRecentMedia(db: PrismaClient, take?: number) {
  const rows = await db.media.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    ...(take === undefined ? {} : { take }),
    select: { id: true, originalName: true, byteSize: true, createdAt: true },
  });
  return rows.map((row) => ({ ...row, url: mediaUrl(row.id) }));
}

export async function searchMedia(db: PrismaClient, query?: string, requestedPage?: string) {
  const q = adminSearch(query);
  const where = q ? { OR: ['originalName', 'contentType', 'blobName'].map(field => ({ [field]: { contains: q } })) } : {};
  const pagination = adminPagination(await db.media.count({ where }), adminPage(requestedPage));
  const rows = await db.media.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: pagination.take, skip: pagination.skip,
    select: { id: true, originalName: true, contentType: true, byteSize: true, createdAt: true },
  });
  return { ...pagination, query: q, items: rows.map(row => ({ ...row, url: mediaUrl(row.id) })) };
}
