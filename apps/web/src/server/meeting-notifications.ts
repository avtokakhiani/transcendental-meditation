import type { PrismaClient } from '../generated/prisma/client';
import { prisma } from './db';
import { enqueueMeetingDelivery } from './meeting-delivery';
import { hasWorkspaceConsent } from '@/lib/workspace-consent';

/** Existing retry entry point queues durable jobs; it never sends inside a request. */
export async function notifyMeetingRegistration(id: string, db: PrismaClient = prisma) {
  await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT [id] FROM [dbo].[meeting_registrations] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
    const registration = await tx.meetingRegistration.findUnique({ where: { id }, include: { meeting: true } });
    if (!registration || !hasWorkspaceConsent(registration) || registration.processingRestrictedAt || registration.retentionExpiresAt <= new Date()) return;
    await enqueueMeetingDelivery(tx, registration, registration.meeting.startsAt);
  });
}
