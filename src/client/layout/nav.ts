import type { MessageKey } from '../i18n/i18n';

export interface NavEntry {
  to: string;
  label: MessageKey;
  end?: boolean;
  /** Shows the count of new guest orders. */
  badge?: 'orders';
}

export const navItems: NavEntry[] = [
  { to: '/', label: 'nav.home', end: true },
  { to: '/cook', label: 'nav.cook' },
  { to: '/pantry', label: 'nav.pantry' },
  { to: '/dishes', label: 'nav.dishes' },
  { to: '/ingredients', label: 'nav.ingredients' },
  { to: '/lab', label: 'nav.lab' },
  { to: '/menus', label: 'nav.menus' },
  { to: '/orders', label: 'nav.orders', badge: 'orders' },
  { to: '/prices', label: 'nav.prices' },
  { to: '/stores', label: 'nav.stores' },
];
