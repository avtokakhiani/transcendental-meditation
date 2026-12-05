'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { requirePrivacyAdministrator } from '@/server/auth';
import { prisma } from '@/server/db';

export async function reconcileMeetingDelivery(data: FormData) {
  const actor = await requirePrivacyAdministrator();
  const input = z.object({ id: z.uuid(), reviewed: z.literal('yes'), outcome: z.enum(['sent', 'not_sent']),
    providerId: z.string().regex(/^(?:[\w-]{1,80})?$/) }).parse(Object.fromEntries(data));
  if (input.outcome === 'sent' && !input.providerId) throw new Error('მიუთითეთ გადამოწმებული Gmail შეტყობინების ID.');
  await prisma.$transaction(async tx => {
    const job = await tx.meetingDelivery.findUniqueOrThrow({ where: { id: input.id } });
    if (job.scope === 'corporate') await tx.$queryRaw`SELECT [id] FROM [dbo].[corporate_inquiries] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${job.targetId}`;
    else await tx.$queryRaw`SELECT [id] FROM [dbo].[meeting_registrations] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${job.targetId}`;
    const current = await tx.meetingDelivery.findUniqueOrThrow({ where: { id: job.id } });
    if (!['uncertain', 'blocked'].includes(current.state)) throw new Error('ამ შეტყობინების გაგზავნის შედეგი შემოწმებას არ საჭიროებს.');
    await tx.meetingDelivery.update({ where: { id: job.id }, data: input.outcome === 'sent'
      ? { state: 'sent', sentAt: new Date(), providerId: `gmail_${input.providerId}`, lastError: null }
      : { state: 'pending', attemptedAt: null, lastError: null } });
    if (input.outcome === 'sent' && job.scope === 'registration' && job.kind === 'confirmation') await tx.meetingRegistration.update({ where: { id: job.targetId }, data: { participantNotifiedAt: new Date() } });
    if (input.outcome === 'sent' && job.scope === 'corporate' && job.kind === 'administrator') await tx.corporateInquiry.update({ where: { id: job.targetId }, data: { adminNotifiedAt: new Date(), adminEmailId: `gmail_${input.providerId}` } });
    await tx.privacyAudit.create({ data: { scope: job.scope, targetId: job.targetId, actorId: actor.id,
      action: input.outcome === 'sent' ? 'delivery_confirmed_sent' : 'delivery_confirmed_not_sent' } });
  });
  revalidatePath('/admin/workspace');
}
