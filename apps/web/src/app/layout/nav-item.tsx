import { NavLink } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { NavEntry } from './nav-items';
import { OrdersBadge } from './orders-badge';

type Props = { entry: NavEntry; isCompact?: boolean };

const linkClass = (isActive: boolean, isCompact: boolean) =>
  [
    'flex items-center gap-2 whitespace-nowrap rounded-md text-sm transition-colors',
    isCompact ? 'justify-center px-3 py-1.5' : 'justify-between px-3 py-2',
    isActive ? 'bg-basil-soft font-semibold text-ink' : 'text-muted hover:bg-paper hover:text-ink',
  ].join(' ');

export function NavItem({ entry, isCompact = false }: Props) {
  const t = useT();
  return (
    <NavLink to={entry.to} end={entry.isEnd} className={({ isActive }) => linkClass(isActive, isCompact)}>
      <span>{t(entry.label)}</span>
      {entry.hasOrdersBadge ? <OrdersBadge /> : null}
    </NavLink>
  );
}
