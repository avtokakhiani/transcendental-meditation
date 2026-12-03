type Probe = () => Promise<unknown>;

/** Share probes across callers, including after a timeout, to bound backend load. */
export function createDependencyHealthHandler(probes: readonly Probe[], { timeoutMs = 10_000, cacheMs = 5_000 } = {}) {
  let pending: Promise<boolean> | undefined;
  let checkedAt = -Infinity;
  let cachedHealthy = false;

  return async function healthResponse(): Promise<Response> {
    if (!pending && Date.now() - checkedAt >= cacheMs) {
      const settled = Promise.allSettled(probes.map(probe => Promise.resolve().then(probe)));
      let timer: ReturnType<typeof setTimeout> | undefined;
      const deadline = new Promise<boolean>(resolve => { timer = setTimeout(() => resolve(false), timeoutMs); });
      pending = Promise.race([settled.then(results => results.length > 0 && results.every(result => result.status === 'fulfilled')), deadline]);
      void pending.then(healthy => { cachedHealthy = healthy; checkedAt = Date.now(); });
      // A timed-out operation can still be running in its SDK. Do not start a
      // second batch until all original probes settle; driver timeouts stay intact.
      void settled.then(() => { clearTimeout(timer); pending = undefined; });
    }
    const healthy = pending ? await pending : cachedHealthy;
    return Response.json({ status: healthy ? 'ok' : 'unavailable' }, {
      status: healthy ? 200 : 503,
      headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  };
}
