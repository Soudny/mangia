import type { MessageKey } from '@/shared/i18n/translate';
import { BASKET, COOKBOOK, MENU_CARD, POT, type BackdropIcon } from './backdrop-icons';

export type NavEntry = {
  to: string;
  label: MessageKey;
  isEnd?: boolean;
  hasOrdersBadge?: boolean;
};

/**
 * A section of the app: a heading in the sidebar (the first, everyday one goes without), a tab with its icon in the
 * phone's bottom bar, and its pages. `alsoUnder` lists other paths that belong to it, like a dish's lab.
 */
export type NavGroup = {
  label: MessageKey;
  hasHeading: boolean;
  icon: BackdropIcon;
  entries: NavEntry[];
  alsoUnder?: string[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'nav.groups.cook',
    hasHeading: false,
    icon: POT,
    entries: [
      { to: '/cook', label: 'nav.cook' },
      { to: '/plans', label: 'nav.plans' },
    ],
  },
  {
    label: 'nav.groups.recipes',
    hasHeading: true,
    icon: COOKBOOK,
    entries: [
      { to: '/dishes', label: 'nav.dishes' },
      { to: '/ingredients', label: 'nav.ingredients' },
    ],
    alsoUnder: ['/lab'],
  },
  {
    label: 'nav.groups.guests',
    hasHeading: true,
    icon: MENU_CARD,
    entries: [
      { to: '/menus', label: 'nav.menus' },
      { to: '/orders', label: 'nav.orders', hasOrdersBadge: true },
    ],
  },
  {
    label: 'nav.groups.shopping',
    hasHeading: true,
    icon: BASKET,
    entries: [
      { to: '/prices', label: 'nav.prices' },
      { to: '/stores', label: 'nav.stores' },
    ],
  },
];

const isUnder = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

/** The section the page at `pathname` belongs to, or null for a page outside every section. */
export function navGroupFor(pathname: string): NavGroup | null {
  const prefixes = (group: NavGroup) => [...group.entries.map((entry) => entry.to), ...(group.alsoUnder ?? [])];
  return NAV_GROUPS.find((group) => prefixes(group).some((prefix) => isUnder(pathname, prefix))) ?? null;
}
