import { useT } from '@/shared/i18n/use-i18n';
import { NavItem } from './nav-item';
import type { NavGroup } from './nav-items';

type Props = { group: NavGroup };

export function NavSection({ group }: Props) {
  const t = useT();
  return (
    <div className="space-y-0.5">
      {group.label ? <p className="px-3 pt-4 pb-1 text-xs font-semibold text-muted">{t(group.label)}</p> : null}
      {group.entries.map((entry) => (
        <NavItem key={entry.to} entry={entry} />
      ))}
    </div>
  );
}
