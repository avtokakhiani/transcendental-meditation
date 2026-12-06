import type { PrismaClient } from '../generated/prisma/client';
import { prisma } from './db';
import { enqueueCorporateDelivery } from './meeting-delivery';
import { hasWorkspaceConsent } from '@/lib/workspace-consent';

/** Queue only; never contact Gmail from a request or blindly retry uncertain sends. */
export async function notifyCorporateInquiry(id: string, db: PrismaClient = prisma) {
  await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT [id] FROM [dbo].[corporate_inquiries] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
    const inquiry = await tx.corporateInquiry.findUnique({ where: { id } });
    if (!inquiry || !hasWorkspaceConsent(inquiry) || inquiry.processingRestrictedAt || inquiry.retentionExpiresAt <= new Date()) return;
    await enqueueCorporateDelivery(tx, inquiry);
  });
}
