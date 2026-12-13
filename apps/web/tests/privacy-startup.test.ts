import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { PrismaClient } from '../src/generated/prisma/client';
import { createPrivacyMaintenance, createPrivacyReadinessHandler, sqlConnectionPreflight,
  transientSqlPreflightFailure } from '../src/server/privacy-startup';
import { createDependencyHealthHandler } from '../src/server/dependency-health';

const deferred = () => { let resolve!: () => void; const promise = new Promise<void>(r => { resolve = r; }); return { promise, resolve }; };

test('cold initialization warms SQL before replay and concurrent callers await the same gate', async () => {
  const warm = deferred(), replay = deferred(), events: string[] = [];
  const state = { initialized: false, healthy: false };
  const c = createPrivacyMaintenance({ readiness: state, preflight: async () => { events.push('select'); await warm.promise; },
    maintain: async () => { events.push('replay'); await replay.promise; events.push('retention-prune-log'); }, failure: async () => {} });
  const first = c.initialize(), second = c.initialize(), sameRun = c.run();
  assert.equal(first, second); assert(!state.initialized);
  await sleep(0); assert.deepEqual(events, ['select']); warm.resolve();
  await sleep(0); assert.deepEqual(events, ['select', 'replay']); assert(!state.initialized);
  replay.resolve(); await Promise.all([first, second, sameRun]);
  assert.deepEqual(events, ['select', 'replay', 'retention-prune-log']); assert(state.initialized && state.healthy);
  await c.initialize(); assert.equal(events.length, 3);
});

test('transient preflight retries once after settlement; no overlapping requests', async () => {
  let active = 0, peak = 0, calls = 0, delays = 0;
  await sqlConnectionPreflight(async () => {
    active++; peak = Math.max(peak, active);
    try { await sleep(2); if (++calls === 1) throw { code: 'P2010', meta: { driverAdapterError: { cause: { originalCode: 40613 } } } }; }
    finally { active--; }
  }, { sleep: async () => { assert.equal(active, 0); delays++; } });
  assert.equal(calls, 2); assert.equal(peak, 1); assert.equal(delays, 1);
});

test('persistent transient failure exhausts two attempts and leaves initialization permanently failed', async () => {
  let calls = 0, maintenance = 0, failures = 0;
  const state = { initialized: false, healthy: false };
  const c = createPrivacyMaintenance({ readiness: state, preflight: async () => { calls++; throw { code: 'ECONNRESET' }; },
    maintain: async () => { maintenance++; }, failure: async () => { failures++; }, preflightOptions: { sleep: async () => {} } });
  const initial = c.initialize(); await assert.rejects(initial); await assert.rejects(c.initialize());
  assert.equal(calls, 2); assert.equal(maintenance, 0); assert.equal(failures, 1); assert(!state.initialized && !state.healthy);
});

test('permission/configuration/authentication errors and every P2028 are never classified transient', async () => {
  for (const e of [{ code: 'ELOGIN' }, { number: 229 }, { code: 'P1000' }, { code: 'P2028', cause: { code: 'ETIMEOUT' } },
    { code: 'ECONNRESET', cause: { code: 'ELOGIN' } }, new Error('ECONNRESET'), { kind: 'Unknown' }]) {
    assert.equal(transientSqlPreflightFailure(e), false);
    let calls = 0;
    await assert.rejects(sqlConnectionPreflight(async () => { calls++; throw e; }, { sleep: async () => {} }));
    assert.equal(calls, 1);
  }
});

test('actual adapter structured code shapes are classified without reading messages', () => {
  assert(transientSqlPreflightFailure({ code: 'P2010', meta: { driverAdapterError: { cause: { originalCode: 'ETIMEOUT', kind: 'mssql', code: 40613 } } } }));
  assert(!transientSqlPreflightFailure({ originalCode: 'EREQUEST', kind: 'mssql', code: 229 }));
  assert(!transientSqlPreflightFailure({ kind: 'AuthenticationFailed', cause: { code: 'ECONNRESET' } }));
});

test('preflight deadline fails closed without retrying its still-pending read', async () => {
  const pending = deferred(); let queries = 0, maintained = 0;
  const state = { initialized: false, healthy: false };
  const c = createPrivacyMaintenance({ readiness: state, preflight: async () => { queries++; await pending.promise; },
    maintain: async () => { maintained++; }, failure: async () => {}, preflightOptions: { deadlineMs: 15 } });
  await assert.rejects(c.initialize(), /deadline/); pending.resolve(); await sleep(0);
  assert.equal(queries, 1); assert.equal(maintained, 0); assert(!state.initialized);
});

test('replay P2028 and later required-maintenance failures propagate without automatic replay retries', async () => {
  for (const error of [{ code: 'P2028' }, new Error('ledger integrity'), new Error('retention failure'), new Error('log failure')]) {
    let runs = 0; const state = { initialized: false, healthy: false };
    const c = createPrivacyMaintenance({ readiness: state, preflight: async () => {}, maintain: async () => { runs++; throw error; },
      failure: async () => { throw new Error('secondary log failure'); } });
    await assert.rejects(c.initialize(), e => e === error); assert.equal(runs, 1); assert(!state.initialized && !state.healthy);
  }
});

test('readiness is unavailable until initialization, checks dependencies, and never invokes a worker', async () => {
  let ready = false, probes = 0;
  const handler = createPrivacyReadinessHandler(() => ready, createDependencyHealthHandler([async () => { probes++; }], { cacheMs: 0 }));
  const before = await handler(); assert.equal(before.status, 503); assert.equal(probes, 0);
  assert.match(before.headers.get('cache-control')!, /no-store/); assert.match(before.headers.get('x-robots-tag')!, /noindex/);
  ready = true; assert.equal((await handler()).status, 200); assert.equal(probes, 1);
  const failed = createPrivacyReadinessHandler(() => true, createDependencyHealthHandler([async () => { throw new Error('storage'); }]));
  assert.equal((await failed()).status, 503);
});

test('periodic maintenance is single-flight and readiness reflects a later failure without reopening failed initialization', async () => {
  let fail = false; const state = { initialized: false, healthy: false };
  const c = createPrivacyMaintenance({ readiness: state, preflight: async () => {}, maintain: async () => { if (fail) throw new Error('failure'); }, failure: async () => {} });
  await c.initialize(); assert(state.initialized && state.healthy); fail = true;
  await assert.rejects(c.run()); assert(state.initialized && !state.healthy);
  fail = false; const a = c.run(), b = c.run(); assert.equal(a, b); await a; assert(state.initialized && state.healthy);
});

function delayedClient(delayMs: number) {
  const counts = { starts: 0, callbacks: 0, commits: 0, rollbacks: 0 };
  const query = async () => ({ columnNames: [], columnTypes: [], rows: [] });
  const adapter = { provider: 'sqlserver', adapterName: 'synthetic-startup',
    getConnectionInfo: () => ({ schemaName: 'dbo', supportsRelationJoins: false, maxBindValues: 2098 }),
    queryRaw: query, executeRaw: async () => 0, dispose: async () => {},
    startTransaction: async () => { counts.starts++; await sleep(delayMs); return {
      provider: 'sqlserver', adapterName: 'synthetic-startup', options: { usePhantomQuery: true }, queryRaw: query, executeRaw: async () => 0,
      commit: async () => { counts.commits++; }, rollback: async () => { counts.rollbacks++; },
    }; } };
  const factory = { provider: 'sqlserver', adapterName: 'synthetic-startup', connect: async () => adapter };
  const db = new PrismaClient({ adapter: factory as unknown as NonNullable<NonNullable<ConstructorParameters<typeof PrismaClient>[0]>['adapter']> });
  return { db, counts };
}

test('actual Prisma runtime abandons slow default acquisition and cleans up the late transaction', async () => {
  const { db, counts } = delayedClient(2250);
  try {
    await assert.rejects(db.$transaction(async () => { counts.callbacks++; }), e => (e as { code?: string }).code === 'P2028');
    await sleep(400); assert.deepEqual(counts, { starts: 1, callbacks: 0, commits: 0, rollbacks: 1 });
  } finally { await db.$disconnect(); }
});

test('actual Prisma runtime accepts delayed acquisition with the approved replay-only budget', async () => {
  const { db, counts } = delayedClient(2250);
  try {
    await db.$transaction(async () => { counts.callbacks++; }, { maxWait: 15000, timeout: 5000 });
    assert.deepEqual(counts, { starts: 1, callbacks: 1, commits: 1, rollbacks: 0 });
  } finally { await db.$disconnect(); }
});

test('execution failure still rolls back instead of retrying the callback', async () => {
  const { db, counts } = delayedClient(0);
  try {
    await assert.rejects(db.$transaction(async () => { counts.callbacks++; throw new Error('rollback fixture'); }, { maxWait: 15000, timeout: 5000 }));
    assert.deepEqual(counts, { starts: 1, callbacks: 1, commits: 0, rollbacks: 1 });
  } finally { await db.$disconnect(); }
});
