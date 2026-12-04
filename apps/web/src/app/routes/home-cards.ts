import type { MessageKey } from '@/shared/i18n/translate';

export type HomeCardEntry = { to: string; title: MessageKey; body: MessageKey };

export const HOME_CARDS: HomeCardEntry[] = [
  { to: '/cook', title: 'home.cookTitle', body: 'home.cookBody' },
  { to: '/plans', title: 'home.plansTitle', body: 'home.plansBody' },
  { to: '/dishes', title: 'home.cookbookTitle', body: 'home.cookbookBody' },
  { to: '/menus', title: 'home.menusTitle', body: 'home.menusBody' },
  { to: '/lab', title: 'home.labTitle', body: 'home.labBody' },
];
