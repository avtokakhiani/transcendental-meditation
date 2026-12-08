'use server';
import { requirePrivacyAdministrator } from '@/server/auth';
import { prisma } from '@/server/db';
import { searchInquiries } from '@/server/services/admin-inquiries';

/** Contact searches stay in the authenticated POST body, outside URLs/history/referrers. */
export async function searchInquiriesAction(data: FormData) {
  await requirePrivacyAdministrator();
  try {
    return await searchInquiries(prisma, typeof data.get('q') === 'string' ? String(data.get('q')) : '',
      typeof data.get('page') === 'string' ? String(data.get('page')) : '1');
  } catch {
    // Do not let ORM errors containing a contact search reach framework request logs.
    throw new Error('მოთხოვნების ძებნა ვერ დასრულდა. სცადეთ ხელახლა.');
  }
}
