import type { Metadata } from 'next';
import { AdminNav } from '@/components/admin/admin-nav';
import { LogoMark } from '@/components/site/logo';
import { requireUser } from '@/server/auth';
import { logoutAction } from '../login/actions';

export const metadata: Metadata = { title: 'მართვის პანელი', robots: { index: false } };

async function meetingEmailUnavailable() {
  const deliveryExpected = process.env.NODE_ENV === 'production'
    || (process.env.MEETING_DELIVERY_ENABLED === 'true' && process.env.PRIVACY_EMAIL_DELIVERY_ENABLED === 'true');
  if (!deliveryExpected) return false;
  if (!meetingDeliveryEnabled()) return true;

  try {
    workspaceConfiguration();
    return !(await configuredWorkspaceTokenStore().load());
  } catch {
    return true;
  }
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-dvh bg-cream-100 lg:flex">
      <aside className="border-b border-cream-300 bg-cream-50 lg:sticky lg:top-0 lg:flex lg:flex-col lg:overflow-hidden lg:h-dvh lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex shrink-0 items-center gap-3 px-4 py-4 lg:px-5 lg:py-5">
          <LogoMark className="size-8 text-plum-700" />
          <span className="text-sm text-plum-800">მართვის პანელი</span>
          <form action={logoutAction} className="ml-auto lg:hidden">
            <button type="submit" className="text-xs text-plum-500 hover:text-plum-900">გასვლა</button>
          </form>
        </div>
        <div className="px-3 pb-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:thin] lg:[scrollbar-color:var(--color-cream-300)_transparent]">
          <AdminNav />
        </div>
        <div className="hidden shrink-0 space-y-1.5 border-t border-cream-300 px-5 py-4 lg:block">
          <p className="text-sm leading-6 text-plum-800 [overflow-wrap:anywhere]">{user.firstName} {user.lastName}</p>
          <p className="text-xs leading-5 text-plum-600">{user.role === 'admin' ? 'ადმინისტრატორი' : 'რედაქტორი'}</p>
          <form action={logoutAction}>
            <button type="submit" className="block py-1 text-sm text-plum-700 hover:text-plum-900">გასვლა</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}
