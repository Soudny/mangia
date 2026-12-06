import { useT } from '@/shared/i18n/use-i18n';
import { NavItem } from './nav-item';
import type { NavGroup } from './nav-items';

type Props = { group: NavGroup };

/** A section of the sidebar: set apart by a rule and a small capitalised heading, so it reads as a heading, not a link. */
export function NavSection({ group }: Props) {
  const t = useT();
  return (
    <div className={group.hasHeading ? 'mt-4 space-y-0.5 border-t border-line pt-4' : 'space-y-0.5'}>
      {group.hasHeading ? (
        <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted/80 uppercase">{t(group.label)}</p>
      ) : null}
      {group.entries.map((entry) => (
        <NavItem key={entry.to} entry={entry} />
      ))}
    </div>
  );
}
