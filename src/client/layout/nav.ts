import type { MessageKey } from '../i18n/i18n';

export interface NavEntry {
  to: string;
  label: MessageKey;
  end?: boolean;
}

export const navItems: NavEntry[] = [
  { to: '/', label: 'nav.home', end: true },
  { to: '/prices', label: 'nav.prices' },
  { to: '/stores', label: 'nav.stores' },
];
