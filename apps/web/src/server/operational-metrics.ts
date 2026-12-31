// Shared across the instrumentation and route bundles. No request data or error objects.
type Worker = 'meeting' | 'media' | 'indexNow' | 'privacy';
type Outcome = 'ok' | 'idle' | 'waiting' | 'failed';
type Admission = 'memory' | 'memory-before-child' | 'memory-during-child' | 'lease-held' | 'lease-reacquire' | 'temp-space';
type Category = 'render' | 'route' | 'action' | 'proxy' | 'other';
type Sink = (record: Record<string, unknown>, now: Date, signal: AbortSignal) => Promise<void>;
const minute = 60_000;
const worker = () => ({ ok: 0, idle: 0, waiting: 0, failed: 0, totalMs: 0, maxMs: 0 });

function counters() {
  return {
    workers: { meeting: worker(), media: worker(), indexNow: worker(), privacy: worker() },
    errors: { render: 0, route: 0, action: 0, proxy: 0, other: 0 },
    admission: { memory: 0, 'memory-before-child': 0, 'memory-during-child': 0,
      'lease-held': 0, 'lease-reacquire': 0, 'temp-space': 0 },
  };
}

export function createMetrics(write: Sink, clock = Date.now) {
  const totals = counters();
  const startedAt = new Date(clock() - process.uptime() * 1000).toISOString();
  let lastAttempt = -Infinity, lastException = -Infinity, lastSample = -Infinity;
  let busy = false, writeFailures = 0;
  let startup: { durationMs: number; outcome: 'ready' | 'module' | 'configuration' | 'sql' | 'maintenance' };
  let samples = 0, rssMax = 0, heapUsedMax = 0, availableMin = Infinity;

  // Cumulative snapshots survive a missed write. At most one outstanding request.
  async function report(exceptional: boolean) {
    if (!startup || busy) return;
    const now = clock();
    const due = now - lastAttempt >= 60 * minute || (exceptional && now - lastException >= 60 * minute);
    if (!due && now - lastSample < 5 * minute) return;
    try {
      const { rss, heapUsed, heapTotal } = process.memoryUsage();
      const available = process.availableMemory();
      samples++;
      lastSample = now;
      rssMax = Math.max(rssMax, rss);
      heapUsedMax = Math.max(heapUsedMax, heapUsed);
      availableMin = Math.min(availableMin, available);
      if (!due) return;
      busy = true;
      lastAttempt = now;
      if (exceptional) lastException = now;
      const date = new Date(now);
      await write({
        event: 'runtime_v1', createdAt: date.toISOString(), startedAt, startup, writeFailures,
        memoryBytes: { samples, rss, heapUsed, heapTotal, available, rssMax, heapUsedMax, availableMin },
        ...structuredClone(totals),
      }, date, AbortSignal.timeout(2000));
    } catch {
      writeFailures++;
    } finally {
      busy = false;
    }
  }

  return {
    startup(outcome: typeof startup['outcome']) {
      startup = { durationMs: Math.round(process.uptime() * 1000), outcome };
      return report(false);
    },
    error(category: Category) {
      totals.errors[Object.hasOwn(totals.errors, category) ? category : 'other']++;
      void report(true);
    },
    admission(reason: Admission) {
      if (Object.hasOwn(totals.admission, reason)) totals.admission[reason]++;
      void report(true);
    },
    worker(name: Worker, outcome: Outcome, elapsed: number) {
      const counts = totals.workers[name];
      counts[outcome]++;
      const ms = Math.round(elapsed);
      counts.totalMs += ms;
      counts.maxMs = Math.max(counts.maxMs, ms);
      void report(outcome === 'failed');
    },
  };
}

const state = globalThis as typeof globalThis & { learntmMetrics?: ReturnType<typeof createMetrics> };
export function installMetrics(write: Sink) {
  return state.learntmMetrics ??= createMetrics(write);
}
export function metrics() { return state.learntmMetrics; }

export async function measureWorker<T>(name: Worker, run: () => Promise<T>, classify: (value: T) => Outcome): Promise<T> {
  const start = performance.now();
  let outcome: Outcome = 'failed';
  try {
    const value = await run();
    outcome = classify(value);
    return value;
  } finally {
    metrics()?.worker(name, outcome, performance.now() - start);
  }
}
