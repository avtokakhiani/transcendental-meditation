import type { Metadata, Route } from 'next';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { LoginFormFields } from '@/components/admin/login-form-fields';
import { LogoMark } from '@/components/site/logo';
import { getCurrentUser } from '@/server/auth';
import { productionAdminAllowed, productionAdminSignInRequired } from '@/server/admin-access';
import { loginAction } from './actions';

export const metadata: Metadata = { title: 'შესვლა', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const requestHeaders = await headers();
  if (productionAdminSignInRequired(requestHeaders)) {
    // Azure serves this fixed platform endpoint outside Next's generated routes.
    redirect('/.auth/login/aad?post_login_redirect_uri=/admin/login' as Route);
  }
  if (!productionAdminAllowed(requestHeaders)) notFound();
  if ((await getCurrentUser()) !== null) redirect('/admin/posts');
  const { error } = await searchParams;

  return (
    <main className="grid min-h-dvh place-items-center bg-cream-100 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <LogoMark className="mx-auto size-14 text-plum-700" />
          <h1 className="mt-5 text-xl font-normal text-plum-800">მართვის პანელი</h1>
          <p className="mt-1 text-sm text-plum-400">შედით ანგარიშში</p>
        </div>
        <form action={loginAction} className="rounded-3xl bg-cream-50 p-7 shadow-xl shadow-plum-900/5">
          <LoginFormFields hasError={error !== undefined} />
        </form>
      </div>
    </main>
  );
}
