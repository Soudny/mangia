import type { MessageKey } from '@/shared/i18n/translate';

export type NavEntry = {
  to: string;
  label: MessageKey;
  isEnd?: boolean;
  hasOrdersBadge?: boolean;
};

export const NAV_ITEMS: NavEntry[] = [
  { to: '/', label: 'nav.home', isEnd: true },
  { to: '/cook', label: 'nav.cook' },
  { to: '/shopping', label: 'nav.shopping' },
  { to: '/dishes', label: 'nav.dishes' },
  { to: '/ingredients', label: 'nav.ingredients' },
  { to: '/lab', label: 'nav.lab' },
  { to: '/menus', label: 'nav.menus' },
  { to: '/orders', label: 'nav.orders', hasOrdersBadge: true },
  { to: '/prices', label: 'nav.prices' },
  { to: '/stores', label: 'nav.stores' },
];
