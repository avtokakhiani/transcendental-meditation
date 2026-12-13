/** No database or provider imports: shared by instrumentation and route bundles. */
export interface PrivacyReadiness { initialized: boolean; healthy: boolean }
export function privacyReadinessState(): PrivacyReadiness {
  const state = globalThis as unknown as { learntmPrivacyReadiness?: PrivacyReadiness };
  return state.learntmPrivacyReadiness ??= { initialized: false, healthy: false };
}
export function privacyInitializationReady() {
  const state = privacyReadinessState();
  return state.initialized && state.healthy;
}

/** Inspect structured codes only. Never classify/log exception messages or SQL values. */
export function transientSqlPreflightFailure(error: unknown): boolean {
  const pending: unknown[] = [error], seen = new Set<object>();
  let transient = false;
  for (let inspected = 0; pending.length && inspected < 32; inspected++) {
    const value = pending.shift();
    if (!value || typeof value !== 'object' || seen.has(value)) continue;
    seen.add(value);
    const e = value as Record<string, unknown>;
    const code = typeof e.code === 'string' ? e.code : typeof e.originalCode === 'string' ? e.originalCode : '';
    const number = Number(e.number ?? (typeof e.code === 'number' ? e.code : e.originalCode));
    if (['P2028', 'P1000', 'ELOGIN', 'EACCES', 'EPERM'].includes(code)
      || ['AuthenticationFailed', 'DatabaseAccessDenied', 'DatabaseDoesNotExist'].includes(String(e.kind))
      || [18456, 229, 916, 4060].includes(number)) return false;
    if (['P1001', 'P1002', 'ETIMEOUT', 'ETIMEDOUT', 'ESOCKET', 'ECONNRESET',
      'ECONNREFUSED', 'EHOSTUNREACH', 'ENETUNREACH', 'EAI_AGAIN'].includes(code)
      || [40197, 40501, 40613, 10928, 10929, 49918, 49919, 49920].includes(number)) transient = true;
    for (const key of ['cause', 'originalError', 'meta', 'driverAdapterError']) pending.push(e[key]);
    if (Array.isArray(e.errors)) pending.push(...e.errors);
  }
  return transient;
}

type PreflightOptions = { deadlineMs?: number; delayMs?: number; now?: () => number; sleep?: (ms: number) => Promise<void> };
export async function sqlConnectionPreflight(query: () => Promise<unknown>, options: PreflightOptions = {}) {
  const now = options.now ?? Date.now, deadline = now() + (options.deadlineMs ?? 90_000);
  const sleep = options.sleep ?? (ms => new Promise(resolve => setTimeout(resolve, ms)));
  for (let attempt = 0; attempt < 2; attempt++) {
    const remaining = deadline - now();
    if (remaining <= 0) throw new Error('SQL preflight deadline exceeded');
    let timer: ReturnType<typeof setTimeout> | undefined;
    let deadlineExceeded = false;
    try {
      // Only this read-only query may outlive the deadline. Never retry an
      // abandoned query or start replay after the deadline wins the race.
      await Promise.race([Promise.resolve().then(query), new Promise<never>((_, reject) => {
        timer = setTimeout(() => { deadlineExceeded = true; reject(new Error('SQL preflight deadline exceeded')); }, remaining);
      })]);
      return;
    } catch (error) {
      if (deadlineExceeded || attempt === 1 || !transientSqlPreflightFailure(error)) throw error;
    } finally { clearTimeout(timer); }
    const delay = options.delayMs ?? 1_000;
    if (now() + delay >= deadline) throw new Error('SQL preflight deadline exceeded');
    await sleep(delay);
  }
}

interface MaintenanceDependencies {
  preflight: () => Promise<unknown>;
  maintain: () => Promise<void>;
  failure: () => Promise<unknown>;
  readiness?: PrivacyReadiness;
  preflightOptions?: PreflightOptions;
}
export function createPrivacyMaintenance(deps: MaintenanceDependencies) {
  const readiness = deps.readiness ?? { initialized: false, healthy: false };
  let running: Promise<void> | undefined, initialization: Promise<void> | undefined;
  function run(): Promise<void> {
    if (running) return running;
    readiness.healthy = false;
    const task = (async () => {
      try {
        await sqlConnectionPreflight(deps.preflight, deps.preflightOptions);
        await deps.maintain();
      } catch (error) {
        await deps.failure().catch(() => {});
        throw error;
      }
    })();
    running = task;
    void task.then(() => { readiness.healthy = true; running = undefined; },
      () => { readiness.healthy = false; running = undefined; });
    return task;
  }
  function initialize(): Promise<void> {
    // A failed initial gate remains failed for this process. No background replay.
    return initialization ??= run().then(() => { readiness.initialized = true; });
  }
  return { run, initialize };
}

export function createPrivacyReadinessHandler(ready: () => boolean, dependencies: () => Promise<Response>) {
  return async () => ready() ? dependencies() : Response.json({ status: 'unavailable' }, {
    status: 503, headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Robots-Tag': 'noindex, nofollow' },
  });
}
