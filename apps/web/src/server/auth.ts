import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { env } from '@/env';
import { prisma } from '@/server/db';
import { productionAdminAllowed } from './admin-access';

const SESSION_COOKIE = 'tm_session';
// Match App Service's fixed 14-day session window; do not silently extend on reads.
const SESSION_TTL_SECONDS = 14 * 24 * 60 * 60;

interface SessionPayload {
  userId: string;
  sessionVersion: number;
  expiresAt: number;
}

function sign(payload: string): string {
  return createHmac('sha256', env.AUTH_SECRET).update(payload).digest('base64url');
}

function encodeSession(session: SessionPayload): string {
  const payload = Buffer.from(JSON.stringify(session)).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function decodeSession(token: string): SessionPayload | null {
  const [payload, signature] = token.split('.');
  if (payload === undefined || signature === undefined) return null;

  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(sign(payload));
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const value = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Partial<SessionPayload>;
    if (
      typeof value.userId !== 'string' ||
      typeof value.expiresAt !== 'number' ||
      value.expiresAt <= Date.now()
    ) {
      return null;
    }
    // Pre-migration cookies belong only to the initial generation.
    const sessionVersion = value.sessionVersion === undefined ? 0 : value.sessionVersion;
    if (!Number.isSafeInteger(sessionVersion) || sessionVersion < 0) return null;
    return { userId: value.userId, expiresAt: value.expiresAt, sessionVersion };
  } catch {
    return null;
  }
}

/**
 * Secure only when the request really arrived over HTTPS. Keying this off NODE_ENV broke login on
 * the local production container (plain http://localhost), where Safari drops Secure cookies.
 * Azure App Service terminates TLS and forwards the original scheme in x-forwarded-proto.
 */
async function isHttpsRequest(): Promise<boolean> {
  if (process.env.NODE_ENV === 'production') return true;
  const proto = (await headers()).get('x-forwarded-proto')?.split(',')[0]?.trim();
  return proto === 'https';
}

export async function createSession(userId: string, sessionVersion: number): Promise<void> {
  const cookieStore = await cookies();
  const secure = await isHttpsRequest();
  cookieStore.set(
    SESSION_COOKIE,
    encodeSession({ userId, sessionVersion, expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000 }),
    {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    },
  );
}

export async function destroySession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = token && decodeSession(token);
  let revoked = false;
  if (session && productionAdminAllowed(await headers())) {
    // A repeated logout from an older session cannot revoke a later login.
    const result = await prisma.user.updateMany({
      where: { id: session.userId, sessionVersion: session.sessionVersion },
      data: { sessionVersion: { increment: 1 } },
    });
    revoked = result.count === 1;
  }
  cookieStore.delete(SESSION_COOKIE);
  return revoked;
}

export async function getCurrentUser() {
  if (!productionAdminAllowed(await headers())) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = token === undefined ? null : decodeSession(token);
  if (session === null) return null;

  return prisma.user.findFirst({
    where: { id: session.userId, isActive: true, sessionVersion: session.sessionVersion },
    select: { id: true, username: true, firstName: true, lastName: true, role: true },
  });
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (user === null) redirect('/admin/login');
  return user;
}

export async function requirePrivacyAdministrator() {
  const user = await requireUser();
  if (user.role !== 'admin') redirect('/admin');
  return user;
}
