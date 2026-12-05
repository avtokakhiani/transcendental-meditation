import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/server/auth';
import { beginWorkspaceOAuth, WORKSPACE_FLOW_COOKIE, WORKSPACE_PRIVATE_HEADERS } from '@/server/workspace-oauth';

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'development' || process.env.GOOGLE_WORKSPACE_ENABLED !== 'true'
    || new URL(request.url).origin !== 'http://localhost:31997' || request.headers.get('origin') !== 'http://localhost:31997') {
    return new Response(null, { status: 404, headers: WORKSPACE_PRIVATE_HEADERS });
  }
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'admin') return new Response(null, { status: 403, headers: WORKSPACE_PRIVATE_HEADERS });
  const cookie = (await cookies()).get('tm_session')?.value || '';
  try {
    const flow = beginWorkspaceOAuth(createHash('sha256').update(`${actor.id}:${cookie}`).digest('hex'));
    const response = NextResponse.redirect(flow.url, { status: 303, headers: WORKSPACE_PRIVATE_HEADERS });
    response.cookies.set(WORKSPACE_FLOW_COOKIE, flow.state, { httpOnly: true, secure: false, sameSite: 'lax',
      path: '/api/admin/calendar-test/callback', maxAge: 600 });
    return response;
  } catch { return Response.json({ error: 'Workspace-ის ავტორიზაცია არ არის გამართული.' }, { status: 503, headers: WORKSPACE_PRIVATE_HEADERS }); }
}
