import { acceptedConsent } from './workspace-consent-fixture';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { storeCorporateInquiry } from '../src/server/services/corporate-inquiries';
import { deliverMeetingJob } from '../src/server/meeting-delivery';
import { GoogleRequestFailure, type WorkspaceGoogle } from '../src/server/google-workspace';
import { erasePrivateRecord, reapplyErasureLedger } from '../src/server/services/privacy';
import { readErasureLedger } from '../src/server/privacy-files';

async function main() {
  process.loadEnvFile('.env'); const source = process.env.DATABASE_URL!;
  assert.match(source, /^sqlserver:\/\/(localhost|127\.0\.0\.1):(1434|15434);/);
  const database = `tm_corporate_test_${randomUUID().replaceAll('-', '')}`; assert.match(database, /^tm_corporate_test_[a-f0-9]{32}$/);
  const url = source.replace(/database=[^;]+/i, `database=${database}`), admin = createPrismaClient({ url: source, log: [] }), db = createPrismaClient({ url, log: [] });
  const directory = await mkdtemp(path.join(tmpdir(), 'learntm-corporate-ledger-')), previous = process.env.PRIVACY_STORAGE_DIR; process.env.PRIVACY_STORAGE_DIR = directory;
  try {
    await admin.$executeRawUnsafe(`CREATE DATABASE [${database}]`);
    execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'], { env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe' });
    const now = new Date(), input = { ...acceptedConsent, name: 'Synthetic Person', organization: 'Synthetic Org', email: 'synthetic@example.invalid', phone: '', contactMethod: 'ელფოსტით' as const, message: 'Synthetic inquiry', website: '', startedAt: now.getTime() - 5000 };
    const results = await Promise.all(Array.from({ length: 6 }, () => storeCorporateInquiry(db, input, 'synthetic-secret', now)));
    assert.equal(new Set(results.map(value => value.id)).size, 1); assert.equal(await db.corporateInquiry.count(), 1); assert.equal(await db.meetingDelivery.count(), 2);
    const acrossBoundary = new Date((Math.floor(now.getTime() / 600000) + 1) * 600000 + 1);
    assert.equal((await storeCorporateInquiry(db, input, 'synthetic-secret', acrossBoundary)).id, results[0]!.id, 'A retry across the ten-minute boundary must not duplicate the inquiry/jobs.');
    assert.equal(await db.meetingDelivery.count(), 2);
    const inquiry = await db.corporateInquiry.findUniqueOrThrow({ where: { id: results[0]!.id } });
    const jobs = await db.meetingDelivery.findMany({ where: { corporateInquiryId: inquiry.id } });
    const confirmation = jobs.find(job => job.kind === 'confirmation')!, notification = jobs.find(job => job.kind === 'administrator')!;
    let requests = 0, reject = false;
    const google: WorkspaceGoogle = { async request(endpoint, method, body) {
      assert.equal(endpoint, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send'); assert.equal(method, 'POST'); requests++;
      const mime = Buffer.from((body as { raw: string }).raw, 'base64url').toString(); assert.match(mime, /multipart\/alternative/); assert.match(mime, /From: avtokakhiani@tmgeorgia.ge/);
      if (reject) throw new GoogleRequestFailure(429, false); return { id: `synthetic${requests}` };
    } };
    await Promise.all([deliverMeetingJob(db, google, confirmation.id), deliverMeetingJob(db, google, confirmation.id)]); assert.equal(requests, 1);
    reject = true; await deliverMeetingJob(db, google, notification.id);
    let job = await db.meetingDelivery.findUniqueOrThrow({ where: { id: notification.id } }); assert.equal(job.state, 'pending'); assert(job.dueAt > now);
    assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: confirmation.id } })).state, 'sent');
    reject = false; await deliverMeetingJob(db, google, notification.id, { now: job.dueAt });
    await storeCorporateInquiry(db, input, 'synthetic-secret', now); await deliverMeetingJob(db, google, confirmation.id); await deliverMeetingJob(db, google, notification.id); assert.equal(requests, 3);
    assert((await db.corporateInquiry.findUniqueOrThrow({ where: { id: inquiry.id } })).adminNotifiedAt);
    const uncertainInquiry = await storeCorporateInquiry(db, { ...input, email: 'uncertain@example.invalid' }, 'synthetic-secret', now);
    job = await db.meetingDelivery.findUniqueOrThrow({ where: { scope_targetId_kind: { scope: 'corporate', targetId: uncertainInquiry.id, kind: 'administrator' } } });
    let lost = 0; const ambiguous: WorkspaceGoogle = { async request() { lost++; throw new GoogleRequestFailure(503, true); } };
    await deliverMeetingJob(db, ambiguous, job.id); await deliverMeetingJob(db, ambiguous, job.id); assert.equal(lost, 1);
    assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: job.id } })).state, 'uncertain');
    const remaining = await db.meetingDelivery.findFirstOrThrow({ where: { corporateInquiryId: uncertainInquiry.id, kind: 'confirmation' } });
    await db.corporateInquiry.update({ where: { id: uncertainInquiry.id }, data: { processingRestrictedAt: now } });
    await deliverMeetingJob(db, google, remaining.id); assert.equal(requests, 3);
    assert.equal((await db.meetingDelivery.findUniqueOrThrow({ where: { id: remaining.id } })).state, 'cancelled');
    await erasePrivateRecord(db, 'corporate', inquiry.id); assert.equal(await db.meetingDelivery.count({ where: { corporateInquiryId: inquiry.id } }), 0);
    const ledger = await readErasureLedger(); assert.equal(ledger[0]!.externalEmailIds!.length, 4);
    await db.corporateInquiry.create({ data: inquiry });
    await db.meetingDelivery.create({ data: { scope: 'corporate', targetId: inquiry.id, corporateInquiryId: inquiry.id, kind: 'confirmation', dueAt: now } });
    await reapplyErasureLedger(db); assert.equal(await db.corporateInquiry.findUnique({ where: { id: inquiry.id } }), null); assert.equal(await db.meetingDelivery.count({ where: { targetId: inquiry.id } }), 0);
    await assert.rejects(db.meetingDelivery.create({ data: { scope: 'registration', targetId: uncertainInquiry.id, corporateInquiryId: uncertainInquiry.id, kind: 'confirmation', dueAt: now } }), 'Database must reject cross-scope delivery targets.');
    await db.$executeRawUnsafe("CREATE TRIGGER [corporate_queue_failure_test] ON [dbo].[meeting_deliveries] AFTER INSERT AS BEGIN IF EXISTS(SELECT 1 FROM inserted i JOIN dbo.corporate_inquiries c ON c.id=i.corporateInquiryId WHERE c.organization=N'SYNTHETIC ROLLBACK') THROW 51000, 'Synthetic queue failure', 1; END");
    await assert.rejects(storeCorporateInquiry(db, { ...input, organization: 'SYNTHETIC ROLLBACK' }, 'synthetic-secret', now));
    assert.equal(await db.corporateInquiry.count({ where: { organization: 'SYNTHETIC ROLLBACK' } }), 0, 'Queue failure must roll back the inquiry too.');
    await db.$executeRawUnsafe('DROP TRIGGER [corporate_queue_failure_test]');
    console.log('Passed: corporate SQL atomic receipt/jobs, concurrent deduplication, independent confirmation/owner notification, safe retry, ambiguous-send quarantine, restriction, erasure/replay receipts, target constraints and enqueue rollback. No Google requests.');
  } finally {
    await db.$disconnect(); await admin.$executeRawUnsafe(`IF DB_ID('${database}') IS NOT NULL BEGIN ALTER DATABASE [${database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${database}]; END`); await admin.$disconnect();
    if (previous === undefined) delete process.env.PRIVACY_STORAGE_DIR; else process.env.PRIVACY_STORAGE_DIR = previous;
    assert.equal(path.dirname(directory), path.resolve(tmpdir())); await rm(directory, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
