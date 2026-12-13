import type { Prisma, PrismaClient } from '../../generated/prisma/client.ts';
import { PRIVACY_LOG_DAYS, type PrivateRecordScope } from '@/lib/privacy-retention';
import { appendErasure, readErasureLedger, type ErasureEntry } from '@/server/privacy-files';
import { meetingDeliveryReceipts } from '../meeting-delivery';

async function externalDeletionTask(tx: Prisma.TransactionClient, entry: ErasureEntry, receipts: string[]) {
  const task = await tx.privacyErasure.findFirst({ where: { scope: entry.scope, targetId: entry.targetId } });
  if (!task) await tx.privacyErasure.create({ data: { scope: entry.scope, targetId: entry.targetId,
    createdAt: new Date(entry.deletedAt), externalEmailIds: receipts.length ? JSON.stringify(receipts) : null } });
  else if (receipts.length) {
    const existing = task.externalEmailIds ? JSON.parse(task.externalEmailIds) as string[] : [];
    if (receipts.some(id => !existing.includes(id))) await tx.privacyErasure.update({ where: { id: task.id }, data: {
      externalEmailIds: JSON.stringify([...new Set([...existing, ...receipts])]), externalDoneAt: null,
    } });
  }
}

async function restrictWithdrawnRecord(tx: Prisma.TransactionClient, entry: ErasureEntry) {
  const data = { workspaceConsentWithdrawnAt: new Date(entry.deletedAt), processingRestrictedAt: new Date(entry.deletedAt) };
  if (entry.scope === 'registration') await tx.meetingRegistration.updateMany({ where: { id: entry.targetId }, data });
  else await tx.corporateInquiry.updateMany({ where: { id: entry.targetId }, data });
}

export async function withdrawWorkspaceConsent(db: PrismaClient, scope: PrivateRecordScope, id: string,
  options: { actorId?: string; now?: Date; journal?: (entry: ErasureEntry) => Promise<void> } = {}) {
  const now = options.now || new Date();
  return db.$transaction(async tx => {
    if (scope === 'registration') await tx.$queryRaw`SELECT [id] FROM [dbo].[meeting_registrations] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
    else await tx.$queryRaw`SELECT [id] FROM [dbo].[corporate_inquiries] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
    const record = scope === 'registration' ? await tx.meetingRegistration.findUnique({ where: { id } }) : await tx.corporateInquiry.findUnique({ where: { id } });
    if (!record) return false;
    const receipts = [...new Set([...(await meetingDeliveryReceipts(tx, id, scope)), record.adminEmailId,
      'participantEmailId' in record ? record.participantEmailId : null].filter((value): value is string => !!value))];
    const entry: ErasureEntry = { scope, targetId: id, deletedAt: now.toISOString(), kind: 'withdrawal', externalEmailIds: receipts };
    // Durable before SQL commit; restore replays withdrawal even for a lawful hold.
    await (options.journal || appendErasure)(entry);
    await restrictWithdrawnRecord(tx, entry);
    await externalDeletionTask(tx, entry, receipts);
    await tx.meetingDelivery.deleteMany({ where: { scope, targetId: id } });
    await tx.privacyAudit.create({ data: { scope, targetId: id, actorId: options.actorId, action: 'withdraw_workspace_consent', createdAt: now } });
    return true;
  });
}

export async function reapplyErasureLedger(db: PrismaClient) {
  for (const entry of await readErasureLedger()) {
    await db.$transaction(async tx => {
      // Serialize replay with notification delivery. A previously completed
      // erasure takes precedence over restrictions/holds resurrected by a backup.
      if (entry.scope === 'registration') await tx.$queryRaw`SELECT [id] FROM [dbo].[meeting_registrations] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${entry.targetId}`;
      else await tx.$queryRaw`SELECT [id] FROM [dbo].[corporate_inquiries] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${entry.targetId}`;
      const record = entry.scope === 'registration'
        ? await tx.meetingRegistration.findUnique({ where: { id: entry.targetId } })
        : await tx.corporateInquiry.findUnique({ where: { id: entry.targetId } });
      // Receipt IDs in newer independent journals also recover deletion tasks
      // when the backup predates delivery. Legacy journals remain readable.
      const googleReceipts = await meetingDeliveryReceipts(tx, entry.targetId, entry.scope);
      const receipts = [...new Set([...(entry.externalEmailIds || []), ...googleReceipts, record?.adminEmailId,
        record && 'participantEmailId' in record ? record.participantEmailId : null].filter((id): id is string => !!id))];
      await externalDeletionTask(tx, entry, receipts);
      await tx.meetingDelivery.deleteMany({ where: { scope: entry.scope, targetId: entry.targetId } });
      if (entry.kind === 'withdrawal') { await restrictWithdrawnRecord(tx, entry); return; }
      if (entry.scope === 'registration') {
        await tx.meetingRegistration.deleteMany({ where: { id: entry.targetId } });
      }
      else await tx.corporateInquiry.deleteMany({ where: { id: entry.targetId } });
    }, { maxWait: 15000, timeout: 5000 });
  }
}

export async function erasePrivateRecord(db: PrismaClient, scope: PrivateRecordScope, id: string, options: {
  actorId?: string; now?: Date; expiredOnly?: boolean; journal?: (entry: ErasureEntry) => Promise<void>;
} = {}) {
  const now = options.now || new Date();
  return db.$transaction(async tx => {
    if (scope === 'registration') await tx.$queryRaw`SELECT [id] FROM [dbo].[meeting_registrations] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
    else await tx.$queryRaw`SELECT [id] FROM [dbo].[corporate_inquiries] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
    const record = scope === 'registration'
      ? await tx.meetingRegistration.findUnique({ where: { id } }) : await tx.corporateInquiry.findUnique({ where: { id } });
    if (!record) return false;
    if (record.holdUntil && record.holdUntil > now) {
      if (options.expiredOnly) return false;
      throw new Error('Record has a documented preservation hold');
    }
    if (options.expiredOnly && record.retentionExpiresAt > now) return false;
    const googleReceipts = await meetingDeliveryReceipts(tx, id, scope);
    const ids = [...new Set([...googleReceipts, record.adminEmailId, 'participantEmailId' in record ? record.participantEmailId : null].filter((value): value is string => !!value))];
    await (options.journal || appendErasure)({ scope, targetId: id, deletedAt: now.toISOString(), ...(ids.length ? { externalEmailIds: ids } : {}) });
    await externalDeletionTask(tx, { scope, targetId: id, deletedAt: now.toISOString() }, ids);
    await tx.privacyAudit.create({ data: { scope, targetId: id, actorId: options.actorId, action: options.expiredOnly ? 'retention_erasure' : 'requested_erasure', createdAt: now } });
    await tx.meetingDelivery.deleteMany({ where: { scope, targetId: id } });
    if (scope === 'registration') {
      await tx.meetingRegistration.delete({ where: { id } });
    }
    else await tx.corporateInquiry.delete({ where: { id } });
    return true;
  });
}

export async function enforcePrivacyRetention(db: PrismaClient, now = new Date(), journal?: (entry: ErasureEntry) => Promise<void>) {
  const where = { retentionExpiresAt: { lte: now }, OR: [{ holdUntil: null }, { holdUntil: { lte: now } }] };
  let registrations = 0, corporate = 0;
  for (const scope of ['registration', 'corporate'] as const) {
    while (true) {
      const records = scope === 'registration'
        ? await db.meetingRegistration.findMany({ where, select: { id: true }, take: 100 })
        : await db.corporateInquiry.findMany({ where, select: { id: true }, take: 100 });
      if (!records.length) break;
      for (const record of records) {
        if (await erasePrivateRecord(db, scope, record.id, { now, expiredOnly: true, journal })) {
          if (scope === 'registration') registrations++; else corporate++;
        }
      }
    }
  }
  const cutoff = new Date(now.getTime() - PRIVACY_LOG_DAYS * 86400000);
  await db.privacyAudit.deleteMany({ where: { createdAt: { lte: cutoff } } });
  await db.privacyErasure.deleteMany({ where: { createdAt: { lte: cutoff }, OR: [{ externalEmailIds: null }, { externalDoneAt: { not: null } }] } });
  return { registrations, corporate };
}
