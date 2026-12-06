import { createHmac } from 'node:crypto';
import { Prisma, type PrismaClient } from '../../generated/prisma/client.ts';
import type { z } from 'zod';
import type { corporateInquirySchema } from '@/lib/corporate-inquiry';
import { twelveMonthsAfter } from '@/lib/privacy-retention';
import { enqueueCorporateDelivery } from '../meeting-delivery';
import { hasWorkspaceConsent, requireWorkspaceConsent, WORKSPACE_CONSENT_VERSION, type WorkspaceConsentInput } from '@/lib/workspace-consent';

export async function storeCorporateInquiry(db: PrismaClient, input: z.infer<typeof corporateInquirySchema> & Partial<WorkspaceConsentInput>, secret: string, now = new Date()) {
  requireWorkspaceConsent(input);
  const content = { name: input.name, organization: input.organization, email: input.email.toLowerCase(), phone: input.phone, contactMethod: input.contactMethod, message: input.message };
  const bucket = Math.floor(now.getTime() / 600000);
  const keyFor = (value: number) => createHmac('sha256', secret).update(`${value}:${JSON.stringify(content)}`).digest('hex');
  const deduplicationKey = keyFor(bucket), previousKey = keyFor(bucket - 1);
  for (let attempt = 0; ; attempt++) {
  try { return await db.$transaction(async tx => {
  await tx.$queryRaw`SELECT [id] FROM [dbo].[corporate_inquiries] WITH (UPDLOCK, HOLDLOCK, INDEX([corporate_inquiries_deduplicationKey_key])) WHERE [deduplicationKey] IN (CAST(${deduplicationKey} AS VARCHAR(64)), CAST(${previousKey} AS VARCHAR(64)))`;
  // Preserve the existing HMAC keys while covering retries across a bucket boundary.
  const recent = await tx.corporateInquiry.findFirst({ where: { deduplicationKey: { in: [deduplicationKey, previousKey] }, createdAt: { gte: new Date(now.getTime() - 600000) } } });
  const saved = recent || await tx.corporateInquiry.upsert({
    where: { deduplicationKey }, update: {},
    create: { ...content, deduplicationKey, lastBusinessContactAt: now, retentionExpiresAt: twelveMonthsAfter(now),
      workspaceConsentAt: now, workspaceConsentVersion: WORKSPACE_CONSENT_VERSION },
  });
  if (!hasWorkspaceConsent(saved) || saved.processingRestrictedAt) throw new Error('Existing record does not permit Google processing');
  await enqueueCorporateDelivery(tx, saved);
  return { id: saved.id };
  }, { maxWait: 10000, timeout: 15000 });
  } catch (error) {
    const adapter = error instanceof Prisma.PrismaClientKnownRequestError ? error.meta?.driverAdapterError : undefined;
    const cause = adapter instanceof Error ? adapter.cause : undefined;
    const deadlock = error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2034'
      || error.code === 'P2010' && cause && typeof cause === 'object' && 'kind' in cause && cause.kind === 'TransactionWriteConflict');
    if (attempt < 3 && deadlock) { await new Promise(resolve => setTimeout(resolve, 25 * (attempt + 1))); continue; }
    throw error;
  }
  }
}
