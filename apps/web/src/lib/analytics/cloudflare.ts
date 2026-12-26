import { PUBLIC_LANDINGS } from '@/lib/seo/public-content';

const BEACON_URL = 'https://static.cloudflareinsights.com/beacon.min.js';
const BEACON_TOKEN = '78728307d12948499fe4fdcae2e524ce';
const PUBLIC_PAGES = new Set<string>([...PUBLIC_LANDINGS.map(path => path || '/'), '/terms-of-use']);
const ARTICLE_PATH = /^\/blog\/(?:category\/)?[a-z0-9-]+$/;
const BOOK_PATH = /^\/books\/[a-z0-9-]+(?:\/[1-9][0-9]*)?$/;

/** Only known public route shapes; arbitrary URLs, credentials and preview parameters are excluded. */
export function cloudflarePublicPage(url: URL): boolean {
  if (url.origin !== 'https://www.learntm.ge' || url.username || url.password) return false;
  const path = url.pathname;
  if (!PUBLIC_PAGES.has(path) && !ARTICLE_PATH.test(path) && !BOOK_PATH.test(path)) return false;
  const pagination = (path === '/blog' || /^\/blog\/category\/[a-z0-9-]+$/.test(path)) && /^\?page=[1-9][0-9]*$/.test(url.search);
  if (url.search && !pagination) return false;
  return !url.hash || /^#[a-z0-9_-]{1,80}$/i.test(url.hash);
}

/** CF reports referrers, so a private same-site referrer must not reach the beacon. */
function safeReferrer() {
  if (!document.referrer) return true;
  try {
    const referrer = new URL(document.referrer);
    return referrer.origin !== location.origin || cloudflarePublicPage(referrer);
  } catch { return false; }
}

export function cloudflarePermitted() {
  return cloudflarePublicPage(new URL(location.href)) && safeReferrer();
}

let beacon: HTMLScriptElement | null = null;
let retired = false;

/** The unmodified official beacon owns initial and SPA measurements. */
export function startCloudflareAnalytics(onLoaded: () => void) {
  if (retired || beacon || !cloudflarePermitted()) return;
  const existing = document.querySelector<HTMLScriptElement>(`script[src^="${BEACON_URL}"]`);
  if (existing) { beacon = existing; onLoaded(); return; }
  const script = document.createElement('script');
  script.type = 'module';
  script.src = BEACON_URL;
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: BEACON_TOKEN }));
  script.onload = () => {
    if (retired) return;
    if (!cloudflarePermitted()) {
      if (stopCloudflareAnalytics()) location.reload();
      return;
    }
    onLoaded();
  };
  script.onerror = () => { stopCloudflareAnalytics(); };
  beacon = script;
  document.head.append(script);
}

/** Removing the element alone cannot unload executed JS; callers reload the document. */
export function stopCloudflareAnalytics() {
  if (!beacon || retired) return false;
  retired = true;
  beacon.remove();
  beacon = null;
  return true;
}

/** Keep measured and unmeasured paths in separate documents. This guards navigation,
 * not measurement: ordinary public pushState/replaceState calls remain untouched. */
export function installCloudflareNavigationBoundary() {
  const publicDocument = cloudflarePublicPage(new URL(location.href));
  let active = true;
  let leaving = false;
  const wrapped = new Map<'pushState' | 'replaceState', { previous: History['pushState']; handler: History['pushState'] }>();

  function crossesBoundary(url: URL) {
    return url.origin === location.origin && cloudflarePublicPage(url) !== publicDocument;
  }

  function leave(url: URL, replace = false) {
    if (leaving) return;
    leaving = true;
    if (replace) location.replace(url.href);
    else location.assign(url.href);
  }

  function protectHistory() {
    for (const method of ['pushState', 'replaceState'] as const) {
      const previous = history[method];
      if (wrapped.get(method)?.handler === previous) continue;
      const handler: History['pushState'] = function (this: History, data, unused, uri) {
        if (active && uri != null) {
          const target = new URL(uri, location.href);
          if (crossesBoundary(target)) { leave(target, method === 'replaceState'); return; }
        }
        previous.call(this, data, unused, uri);
      };
      history[method] = handler;
      wrapped.set(method, { previous, handler });
    }
  }

  const click = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') as HTMLAnchorElement | null : null;
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const target = new URL(link.href);
    if (crossesBoundary(target)) { event.preventDefault(); leave(target); }
  };
  const historyChanged = (event: Event) => {
    if (!crossesBoundary(new URL(location.href))) return;
    event.stopImmediatePropagation();
    if (!leaving) { leaving = true; location.reload(); }
  };
  protectHistory();
  document.addEventListener('click', click, true);
  window.addEventListener('popstate', historyChanged, true);
  window.addEventListener('hashchange', historyChanged, true);
  return {
    // On browsers using the History API path, the vendor may wrap pushState.
    // Reapply the navigation boundary outside that wrapper after it initializes.
    protectHistory,
    dispose() {
      active = false;
      document.removeEventListener('click', click, true);
      window.removeEventListener('popstate', historyChanged, true);
      window.removeEventListener('hashchange', historyChanged, true);
      for (const [method, entry] of wrapped) if (history[method] === entry.handler) history[method] = entry.previous;
    },
  };
}
