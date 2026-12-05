import { NextRequest, NextResponse } from 'next/server';
import { connectivity, FLOW_COOKIE, PRIVATE_HEADERS, testActor } from '@/server/google-calendar-test';
import { CALLBACK_PATH, TEST_ORIGIN, TEST_PATH } from '@/server/google-calendar-test-core';
import { completeWorkspaceOAuth, WORKSPACE_FLOW_COOKIE } from '@/server/workspace-oauth';
import { createHash } from 'node:crypto';
import { getCurrentUser } from '@/server/auth';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  if (request.nextUrl.searchParams.get('state')?.startsWith('ws.')) {
    if (process.env.NODE_ENV !== 'development' || request.nextUrl.origin !== TEST_ORIGIN) return new Response(null, { status: 404, headers: PRIVATE_HEADERS });
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') return new Response(null, { status: 403, headers: PRIVATE_HEADERS });
    const owner = createHash('sha256').update(`${user.id}:${request.cookies.get('tm_session')?.value || ''}`).digest('hex');
    const success = process.env.GOOGLE_WORKSPACE_ENABLED === 'true'
      && await completeWorkspaceOAuth(owner, request.cookies.get(WORKSPACE_FLOW_COOKIE)?.value, request.nextUrl.searchParams);
    const response = NextResponse.redirect(`${TEST_ORIGIN}/admin/workspace?authorization=${success ? 'saved' : 'failed'}`, { status: 303, headers: PRIVATE_HEADERS });
    response.cookies.set(WORKSPACE_FLOW_COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: false, path: CALLBACK_PATH, maxAge: 0 });
    return response;
  }
  const actor = await testActor();
  if (actor.status !== 200) return new Response(null, { status: actor.status, headers: PRIVATE_HEADERS });
  await connectivity.complete(actor.owner, request.cookies.get(FLOW_COOKIE)?.value, request.nextUrl.searchParams);
  // Remove the authorization code from the address bar before rendering any HTML or assets.
  const response = NextResponse.redirect(`${TEST_ORIGIN}${TEST_PATH}`, { status: 303, headers: { ...PRIVATE_HEADERS, 'X-Calendar-Test-Implementation': connectivity.implementationRevision } });
  response.cookies.set(FLOW_COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: false, path: CALLBACK_PATH, maxAge: 0 });
  return response;
}
