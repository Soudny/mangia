import { Link, useLocation } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { NavIcon } from './nav-icon';
import { NAV_GROUPS, navGroupFor } from './nav-items';
import { OrdersBadge } from './orders-badge';

/** On a phone, the app's sections sit at the bottom of the screen, in thumb's reach; each opens its first page. */
export function MobileTabBar() {
  const t = useT();
  const current = navGroupFor(useLocation().pathname);
  return (
    <nav
      aria-label={t('nav.sections')}
      className="fixed inset-x-0 bottom-0 z-30 grid h-(--tabbar-h) grid-cols-4 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {NAV_GROUPS.map((group) => {
        const isCurrent = group === current;
        const first = group.entries[0];
        if (!first) return null;
        return (
          <Link
            key={group.label}
            to={first.to}
            aria-current={isCurrent ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${isCurrent ? 'text-basil' : 'text-muted hover:text-ink'}`}
          >
            <span className={`relative rounded-full px-4 py-0.5 ${isCurrent ? 'bg-basil-soft' : ''}`}>
              <NavIcon icon={group.icon} className="size-6" />
              {group.entries.some((entry) => entry.hasOrdersBadge) ? <OrdersBadge isOnIcon /> : null}
            </span>
            <span>{t(group.label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
