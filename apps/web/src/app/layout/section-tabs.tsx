import { useLocation } from 'react-router';
import { NavItem } from './nav-item';
import { navGroupFor } from './nav-items';

/** On a phone, the pages of the current section, side by side under the header. */
export function SectionTabs() {
  const group = navGroupFor(useLocation().pathname);
  if (!group) return null;
  return (
    <nav className="grid auto-cols-fr grid-flow-col gap-1 px-3 pb-2">
      {group.entries.map((entry) => (
        <NavItem key={entry.to} entry={entry} isCompact />
      ))}
    </nav>
  );
}
