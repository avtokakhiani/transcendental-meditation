import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { groupAdminMeetings, meetingDeletionTimingAllowed } from '../src/lib/meeting-administration';
import { deleteMeetingData } from '../src/server/services/meeting-administration';
import type { PrismaClient } from '../src/generated/prisma/client';

test('admin groups use end instants, keep drafts upcoming, prioritize cancellations and order dates deterministically', () => {
  const now = new Date('2026-12-09T00:30:00+04:00');
  const row = (id: string, status: string, starts: string, ends: string | null) => ({ id, status, startsAt: new Date(starts), endsAt: ends ? new Date(ends) : null });
  const rows = [
    row('later', 'open', '2026-12-12T10:00:00+04:00', '2026-12-12T11:00:00+04:00'),
    row('ended', 'closed', '2026-12-08T23:30:00+04:00', '2026-12-09T00:30:00+04:00'),
    row('ongoing', 'open', '2026-12-08T23:45:00+04:00', '2026-12-09T00:45:00+04:00'),
    row('old', 'closed', '2026-12-01T10:00:00+04:00', '2026-12-01T11:00:00+04:00'),
    row('draft', 'draft', '2026-11-01T10:00:00+04:00', '2026-11-01T11:00:00+04:00'),
    row('cancelled-old', 'cancelled', '2026-12-01T10:00:00+04:00', '2026-12-01T11:00:00+04:00'),
    row('cancelled-future', 'cancelled', '2026-12-12T10:00:00+04:00', '2026-12-12T11:00:00+04:00'),
    row('legacy', 'closed', '2026-12-02T10:00:00+04:00', null),
  ];
  const before = JSON.stringify(rows), groups = groupAdminMeetings(rows, now);
  assert.deepEqual(groups.upcoming.map(m => m.id), ['draft', 'legacy', 'ongoing', 'later']);
  assert.deepEqual(groups.past.map(m => m.id), ['ended', 'old']);
  assert.deepEqual(groups.cancelled.map(m => m.id), ['cancelled-future', 'cancelled-old']);
  assert(groupAdminMeetings(rows, new Date('2026-12-09T00:45:00+04:00')).past.some(m => m.id === 'ongoing'));
  assert.equal(JSON.stringify(rows), before);
});

test('deletion requires explicit confirmation and a valid identifier before database access', async () => {
  const db = { $transaction() { throw new Error('Database must not be called'); } } as unknown as PrismaClient;
  for (const fields of [{ id: 'invalid', confirmed: 'yes' }, { id: '11111111-1111-4111-8111-111111111111' }, { id: '11111111-1111-4111-8111-111111111111', confirmed: 'no' }]) {
    const form = new FormData();for (const [key, value] of Object.entries(fields)) form.set(key, value!);
    assert((await deleteMeetingData(db, form)).error);
  }
});

test('deletion timing admits drafts, completed meetings and started cancellations, while protecting Calendar work and ongoing meetings', () => {
  const now = new Date('2026-12-09T00:30:00+04:00');
  const meeting = { status: 'closed', startsAt: new Date('2026-12-08T23:30:00+04:00'), endsAt: now };
  for (const status of ['open', 'closed', 'cancelled', 'draft']) assert(meetingDeletionTimingAllowed({ ...meeting, status }, now));
  const ongoing = { ...meeting, endsAt: new Date(now.getTime() + 60000) };
  assert(!meetingDeletionTimingAllowed(ongoing, now));
  assert(meetingDeletionTimingAllowed({ ...ongoing, status: 'cancelled' }, now));
  assert(!meetingDeletionTimingAllowed({ ...meeting, endsAt: null }, now));
  const future = { ...meeting, startsAt: new Date(now.getTime() + 60000) };
  assert(!meetingDeletionTimingAllowed({ ...future, status: 'cancelled' }, now));
  assert(!meetingDeletionTimingAllowed(future, now));
  assert(meetingDeletionTimingAllowed({ ...future, status: 'draft' }, now));
});

test('delete server action enforces existing administrator authorization before calling the deletion service', async () => {
  const source = await readFile('src/app/admin/(panel)/meetings/actions.ts', 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  let authorized = false, called = 0;const paths: string[] = [];
  const imports: Record<string, unknown> = {
    zod: {}, 'next/cache': { revalidatePath: (p: string) => paths.push(p) },
    '@/server/auth': { requirePrivacyAdministrator: async () => { if (!authorized) throw new Error('Unauthorized'); } },
    '@/server/db': { prisma: {} }, '@/server/meeting-notifications': {}, '@/server/services/teachers': {},
    '@/server/services/meeting-administration': { deleteMeetingData: async () => { called++; return { success: 'deleted' }; } },
  };
  const loaded = { exports: {} as { deleteMeeting: (state: {}, data: FormData) => Promise<unknown> } };
  runInNewContext(compiled, { module: loaded, exports: loaded.exports, require: (id: string) => { assert(Object.hasOwn(imports, id));return imports[id]; } });
  await assert.rejects(loaded.exports.deleteMeeting({}, new FormData()), /Unauthorized/);assert.equal(called, 0);
  authorized = true;await loaded.exports.deleteMeeting({}, new FormData());assert.equal(called, 1);assert.deepEqual(paths, ['/admin/meetings', '/introductory-meeting']);
});
