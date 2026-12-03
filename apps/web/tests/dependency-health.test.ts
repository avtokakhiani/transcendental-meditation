import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { createDependencyHealthHandler } from '../src/server/dependency-health';

test('health probes coalesce concurrent callers and cache briefly without exposing results', async () => {
  let calls = 0;
  const get = createDependencyHealthHandler([async () => { calls++; await sleep(5); return { privateData: 'DO_NOT_EXPOSE' }; }]);
  const responses = await Promise.all([get(), get(), get()]);
  assert.equal(calls, 1);
  for (const response of responses) {
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Cache-Control'), 'no-store, max-age=0');
    assert.deepEqual(await response.json(), { status: 'ok' });
  }
  await get();
  assert.equal(calls, 1);
});

test('each failed dependency denies health without leaking exceptions', async () => {
  for (let failed = 0; failed < 3; failed++) {
    const get = createDependencyHealthHandler([0, 1, 2].map(index => async () => {
      if (index === failed) throw new Error('PRIVATE_SQL_OR_STORAGE_DETAILS');
    }));
    const response = await get();
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { status: 'unavailable' });
  }
});

test('a hung dependency times out without starting overlapping probe batches', async () => {
  let calls = 0;
  let finish!: () => void;
  const get = createDependencyHealthHandler([() => { calls++; return new Promise<void>(resolve => { finish = resolve; }); }], { timeoutMs: 10, cacheMs: 0 });
  assert.equal((await get()).status, 503);
  assert.equal((await get()).status, 503);
  assert.equal(calls, 1);
  finish();
  await sleep(0);
});
