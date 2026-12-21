/** Shared publication descriptor. Values come from published snapshots, never drafts. */
export const CANONICAL_ORIGIN = 'https://www.learntm.ge';
export const PUBLIC_HOSTS = new Set(['learntm.ge', 'www.learntm.ge']);
export const PUBLIC_LANDINGS = ['', '/about', '/benefits', '/blog', '/books', '/brain-function', '/faq', '/health', '/how-to-learn', '/introductory-meeting', '/organizaciebitvis', '/peace', '/relationships', '/stress-and-anxiety', '/privacy-policy'] as const;
export type ContentKind = 'WebPage' | 'AboutPage' | 'CollectionPage' | 'Article' | 'Book' | 'Chapter';
export interface PublicContent {
  path: string; title: string; description: string; kind: ContentKind;
  noindex?: boolean; canonical?: string | null; image?: string | null; imageAlt?: string;
  publishedAt?: string | null; modifiedAt?: string | null;
  authors?: Array<{ name: string; id?: string; url?: string; role?: 'author'|'translator'|'editor'|'reviewer' }>;
  parent?: { path: string; title: string }; language?: string;
  categoryIds?:string[];categoryLabel?:string;
  collections?:Array<{path:string;title:string}>;
}
export function canonicalUrl(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//') || /[\u0000-\u0020\\]/.test(path)) throw new Error('Invalid public path');
  const url = new URL(path, CANONICAL_ORIGIN); url.hash = '';
  if (url.origin !== CANONICAL_ORIGIN) throw new Error('Invalid public origin');
  return url.href;
}
/** Keep legitimate same-site legacy overrides; reject foreign/private destinations. */
export function resolvedCanonical(path: string, override?: string | null) {
  if (!override) return canonicalUrl(path);
  try {
    const url = new URL(override, CANONICAL_ORIGIN);
    if (!PUBLIC_HOSTS.has(url.hostname) || !['http:', 'https:'].includes(url.protocol) || url.username || url.password
      || /^\/+(?:admin|api|_next)(?:\/|$)/.test(decodeURIComponent(url.pathname))) return canonicalUrl(path);
    return canonicalUrl(url.pathname + url.search);
  } catch { return canonicalUrl(path); }
}
export function isCanonicalContent(content: PublicContent) {
  return !content.noindex && resolvedCanonical(content.path, content.canonical) === canonicalUrl(content.path);
}
export function canonicalRedirect(input: { host: string; protocol: string; path: string; search?: string; method: string }) {
  if (!PUBLIC_HOSTS.has(input.host.toLowerCase()) || !['GET', 'HEAD'].includes(input.method)
    || /^\/(?:admin|api|_next)(?:\/|$)/.test(input.path)) return null;
  if (input.host.toLowerCase() === 'www.learntm.ge' && input.protocol === 'https:') return null;
  return canonicalUrl(input.path + (input.search ?? ''));
}
export function deterministicDescription(text: string, limit = 180) {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length <= limit ? clean : clean.slice(0, limit).replace(/\s+\S*$/, '') + '…';
}
