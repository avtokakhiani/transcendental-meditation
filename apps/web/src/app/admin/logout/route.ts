import { CANONICAL_ORIGIN } from '@/lib/seo/public-content';
import { submissionOriginAllowed } from '@/lib/submission-origin';
import { productionAdminAllowed } from '@/server/admin-access';
import { destroySession } from '@/server/auth';

export async function POST(request: Request) {
  if (!submissionOriginAllowed(request) || !productionAdminAllowed(request.headers)) {
    return new Response(null, { status: 403 });
  }
  if (!(await destroySession())) return new Response(null, { status: 401 });

  // A native form POST keeps the subsequent GET outside the Next.js router.
  const location = process.env.NODE_ENV === 'production'
    ? `/.auth/logout?post_logout_redirect_uri=${encodeURIComponent(CANONICAL_ORIGIN + '/')}`
    : '/';
  return new Response(null, {
    status: 303,
    headers: { Location: location, 'Cache-Control': 'no-store' },
  });
}
