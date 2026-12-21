import { NextResponse, type NextRequest } from 'next/server';
import { canonicalRedirect, PUBLIC_HOSTS } from './lib/seo/public-content';

export function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').toLowerCase();
  // Only the platform TLS marker on the actual approved Azure host is relevant.
  // This does not alter any origin/authentication guard or trust forwarded hosts.
  const protocol = process.env.WEBSITE_INSTANCE_ID && PUBLIC_HOSTS.has(host)
    && request.headers.get('x-forwarded-proto') === 'https' ? 'https:' : request.nextUrl.protocol;
  const destination = canonicalRedirect({ host, protocol, path: request.nextUrl.pathname, search: request.nextUrl.search, method: request.method });
  if (destination) return NextResponse.redirect(destination, 308);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-learntm-public-path', request.nextUrl.pathname);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (!PUBLIC_HOSTS.has(host) || process.env.PUBLIC_INDEXING_ENABLED !== 'true') response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}
// Original uploads must stream directly: Proxy clones/buffers bodies with a 10 MB default.
// Both exact endpoints enforce their own authentication, origin and bounded-body checks.
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|api/admin/media(?:/upload)?/?$).*)'] };
