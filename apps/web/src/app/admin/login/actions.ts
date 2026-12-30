'use server';

import { compare } from 'bcryptjs';
import type { Route } from 'next';
import { redirect } from 'next/navigation';
import { createSession, destroySession } from '@/server/auth';
import { prisma } from '@/server/db';
import { headers } from 'next/headers';
import { productionAdminAllowed } from '@/server/admin-access';
import { reserveLoginAttempt } from '@/server/login-throttle';

export async function logoutAction(): Promise<void> {
  await destroySession();
  if (process.env.NODE_ENV === 'production' && process.env.AZURE_ADMIN_AUTH_VERIFIED === 'true') {
    redirect('/.auth/logout?post_logout_redirect_uri=/' as Route);
  }
  redirect('/admin/login');
}

export async function loginAction(formData: FormData): Promise<void> {
  if (!productionAdminAllowed(await headers())) redirect('/admin/login?error=invalid');
  const username = formData.get('username');
  const password = formData.get('password');
  if (typeof username !== 'string' || typeof password !== 'string' || username.length > 80 || password.length > 256) {
    redirect('/admin/login?error=invalid');
  }
  if (!reserveLoginAttempt(username)) redirect('/admin/login?error=invalid');

  const user = await prisma.user.findUnique({
    where: { username: username.trim().toLowerCase() },
    select: { id: true, passwordHash: true, isActive: true, sessionVersion: true },
  });

  const valid = user !== null && user.isActive && (await compare(password, user.passwordHash));
  if (!valid || user === null) redirect('/admin/login?error=invalid');

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id, user.sessionVersion);
  redirect('/admin/posts');
}
