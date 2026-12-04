import type { MessageKey } from '@/shared/i18n/translate';

export type NavEntry = {
  to: string;
  label: MessageKey;
  isEnd?: boolean;
  hasOrdersBadge?: boolean;
};

/** A section of the sidebar; the first, everyday one has no heading. */
export type NavGroup = { label: MessageKey | null; entries: NavEntry[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: null,
    entries: [
      { to: '/', label: 'nav.home', isEnd: true },
      { to: '/cook', label: 'nav.cook' },
      { to: '/plans', label: 'nav.plans' },
    ],
  },
  {
    label: 'nav.groups.recipes',
    entries: [
      { to: '/dishes', label: 'nav.dishes' },
      { to: '/ingredients', label: 'nav.ingredients' },
      { to: '/lab', label: 'nav.lab' },
    ],
  },
  {
    label: 'nav.groups.guests',
    entries: [
      { to: '/menus', label: 'nav.menus' },
      { to: '/orders', label: 'nav.orders', hasOrdersBadge: true },
    ],
  },
  {
    label: 'nav.groups.shopping',
    entries: [
      { to: '/prices', label: 'nav.prices' },
      { to: '/stores', label: 'nav.stores' },
    ],
  },
];

export const NAV_ITEMS: NavEntry[] = NAV_GROUPS.flatMap((group) => group.entries);
