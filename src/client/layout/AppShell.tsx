import { useQueryClient } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useT, type MessageKey } from '../i18n/i18n';
import { useNewOrderCount } from '../features/menus/api';
import { authClient } from '../lib/auth-client';
import { Spinner } from '../ui/Field';
import { LanguageSwitch } from '../ui/LanguageSwitch';
import { navItems } from './nav';

/** Signed-in layout: navigation plus the current page. Redirects to /login without a session. */
export function AppShell() {
  const t = useT();
  const session = authClient.useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (session.isPending) return <Spinner label={t('common.loading')} />;
  if (!session.data) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  async function signOut() {
    await authClient.signOut();
    queryClient.clear();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-dvh md:flex">
      <aside className="hidden w-56 shrink-0 border-r border-line bg-surface md:flex md:flex-col">
        <div className="px-5 py-5 text-xl font-bold tracking-tight text-accent">{t('app.name')}</div>
        <nav className="flex-1 space-y-0.5 px-3">
          {navItems.map((item) => (
            <NavItem key={item.to} to={item.to} label={item.label} end={item.end} badge={item.badge} />
          ))}
        </nav>
        <div className="space-y-2 border-t border-line px-5 py-4 text-sm">
          <div className="truncate text-ink-soft" title={session.data.user.email}>
            {session.data.user.name}
          </div>
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="text-ink-soft hover:text-ink" onClick={signOut}>
              {t('nav.signOut')}
            </button>
            <LanguageSwitch />
          </div>
        </div>
      </aside>

      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 md:hidden">
        <span className="text-lg font-bold text-accent">{t('app.name')}</span>
        <div className="flex items-center gap-3">
          <LanguageSwitch />
          <button type="button" className="text-sm text-ink-soft" onClick={signOut}>
            {t('nav.signOut')}
          </button>
        </div>
      </header>
      <nav className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-2 py-1.5 md:hidden">
        {navItems.map((item) => (
          <NavItem key={item.to} to={item.to} label={item.label} end={item.end} badge={item.badge} compact />
        ))}
      </nav>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-5xl">
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

function NavItem({
  to,
  label,
  end,
  compact,
  badge,
}: {
  to: string;
  label: MessageKey;
  end?: boolean;
  compact?: boolean;
  badge?: 'orders';
}) {
  const t = useT();
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        [
          'flex items-center justify-between gap-2 whitespace-nowrap rounded-lg text-sm transition-colors',
          compact ? 'px-3 py-1.5' : 'px-3 py-2',
          isActive ? 'bg-accent-soft font-medium text-ink' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
        ].join(' ')
      }
    >
      <span>{t(label)}</span>
      {badge === 'orders' && <OrdersBadge />}
    </NavLink>
  );
}

function OrdersBadge() {
  const count = useNewOrderCount();
  const n = count.data?.new ?? 0;
  if (n === 0) return null;
  return <span className="num rounded-full bg-tag px-1.5 text-xs font-semibold leading-5 text-tag-ink">{n}</span>;
}
