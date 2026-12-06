import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { authClient } from '@/shared/auth/auth-client';
import { useT } from '@/shared/i18n/use-i18n';
import { Spinner } from '@/shared/ui/spinner';
import { MobileHeader } from './mobile-header';
import { MobileTabBar } from './mobile-tab-bar';
import { PageBackdrop } from './page-backdrop';
import { Sidebar } from './sidebar';
import { useSignOut } from './use-sign-out';
import { useUserLang } from './use-user-lang';

export function AppShell() {
  const t = useT();
  const session = authClient.useSession();
  const location = useLocation();
  const signOut = useSignOut();
  useUserLang(Boolean(session.data));

  if (session.isPending) return <Spinner label={t('common.loading')} />;
  if (!session.data) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;

  const handleSignOut = () => {
    void signOut();
  };

  return (
    <div className="min-h-dvh md:flex">
      <Sidebar userName={session.data.user.name} userEmail={session.data.user.email} onSignOut={handleSignOut} />
      <MobileHeader onSignOut={handleSignOut} />
      <main className="min-w-0 flex-1 px-4 pt-6 pb-[calc(var(--tabbar-h)+1.5rem)] md:px-8 md:py-8">
        <PageBackdrop />
        <div className="relative z-10 mx-auto max-w-5xl">
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <MobileTabBar />
    </div>
  );
}
