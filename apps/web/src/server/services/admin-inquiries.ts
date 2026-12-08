import type { PrismaClient } from '../../generated/prisma/client.ts';
import { adminPage, adminPagination, adminSearch } from '../../lib/admin-pagination';
import { formatMeetingDate } from '../../lib/meetings';

export async function searchInquiries(db: PrismaClient, query?: string, requestedPage?: string) {
  const q = adminSearch(query);
  const where = q ? { OR: ['organization', 'name', 'email', 'phone'].map(field => ({ [field]: { contains: q } })) } : {};
  const pagination = adminPagination(await db.corporateInquiry.count({ where }), adminPage(requestedPage));
  const rows = await db.corporateInquiry.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    skip: pagination.skip, take: pagination.take,
    select: { id: true, organization: true, name: true, email: true, createdAt: true, processingRestrictedAt: true,
      deliveries: { select: { id: true, kind: true, state: true } } },
  });
  return { ...pagination, query: q, items: rows.map(({processingRestrictedAt, ...row}) => ({ ...row,
    createdAt: row.createdAt.toISOString(), createdAtLabel: formatMeetingDate(row.createdAt), restricted: Boolean(processingRestrictedAt),
  })) };
}
export type InquirySearchResult = Awaited<ReturnType<typeof searchInquiries>>;
