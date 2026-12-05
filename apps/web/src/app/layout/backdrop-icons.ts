/**
 * The large icon behind each main page, drawn on a 120×120 grid in rounded strokes like the app's line icons.
 * Each page has its own: a pot to cook, a calendar of plans, an open cookbook, a basil sprig for ingredients, a
 * menu card with the Mangia M, a service bell for orders, the Mangia price tag, and a shopping basket.
 */
export type BackdropIcon = { paths: readonly string[]; transform?: string };

const POT: BackdropIcon = {
  paths: [
    'M22 58H98V86A14 14 0 0 1 84 100H36A14 14 0 0 1 22 86Z',
    'M18 50H102',
    'M52 43H68',
    'M22 68H12',
    'M98 68H108',
    'M44 34C40 28 48 24 44 16',
    'M60 34C56 28 64 24 60 16',
    'M76 34C72 28 80 24 76 16',
  ],
};

const CALENDAR: BackdropIcon = {
  paths: [
    'M28 28H92A8 8 0 0 1 100 36V94A8 8 0 0 1 92 102H28A8 8 0 0 1 20 94V36A8 8 0 0 1 28 28Z',
    'M20 46H100',
    'M42 18V36',
    'M78 18V36',
    'M33 64L40 71L51 59',
    'M33 86L40 93L51 81',
    'M62 65H86',
    'M62 87H86',
  ],
};

const COOKBOOK: BackdropIcon = {
  paths: [
    'M60 34C48 26 32 24 16 26V94C32 92 48 94 60 102',
    'M60 34C72 26 88 24 104 26V94C88 92 72 94 60 102',
    'M60 34V102',
    'M84 26V50L90 44L96 50V26',
    'M28 44C36 43 44 44 50 47',
    'M28 58C36 57 44 58 50 61',
    'M28 72C36 71 44 72 50 75',
  ],
};

const BASIL: BackdropIcon = {
  paths: [
    'M60 110C60 86 58 62 62 32',
    'M62 32C50 24 50 10 62 4C74 10 74 24 62 32Z',
    'M62 29V12',
    'M60 72C44 74 30 64 28 50C44 46 56 56 60 72Z',
    'M58 69C50 62 40 56 32 52',
    'M61 58C76 58 90 46 92 32C76 30 64 42 61 58Z',
    'M63 55C72 48 80 40 88 35',
  ],
};

const MENU_CARD: BackdropIcon = {
  paths: [
    'M34 14H86A6 6 0 0 1 92 20V100A6 6 0 0 1 86 106H34A6 6 0 0 1 28 100V20A6 6 0 0 1 34 14Z',
    // The Mangia M.
    'M50 30V44',
    'M50 35A5 5 0 0 1 60 35V44',
    'M60 35A5 5 0 0 1 70 35V44',
    'M42 60H78',
    'M42 72H72',
    'M42 84H78',
    'M42 96H64',
  ],
};

const SERVICE_BELL: BackdropIcon = {
  paths: ['M26 84A34 34 0 0 1 94 84', 'M20 84H100', 'M14 96H106', 'M60 50V42', 'M53 40H67', 'M42 66A20 20 0 0 1 54 56'],
};

/** The Mangia price tag from the logo, with its M. */
const PRICE_TAG: BackdropIcon = {
  transform: 'rotate(-8 60 60)',
  paths: [
    'M18 60L38 30H102V90H38Z',
    'M45 60A9 9 0 1 0 27 60A9 9 0 1 0 45 60Z',
    'M53.3 46V74',
    'M53.3 55.3A9.4 9.4 0 0 1 72 55.3V74',
    'M72 55.3A9.4 9.4 0 0 1 90.7 55.3V74',
  ],
};

const BASKET: BackdropIcon = {
  paths: ['M38 50L52 22', 'M82 50L68 22', 'M14 50H106', 'M20 50L30 98H90L100 50', 'M46 62V86', 'M60 62V86', 'M74 62V86'],
};

const FLASK: BackdropIcon = {
  paths: ['M48 14H72', 'M52 14V44L28 92A8 8 0 0 0 35 104H85A8 8 0 0 0 92 92L68 44V14', 'M38 78H82', 'M54 90H56', 'M66 86H68'],
};

/** Which icon a page shows, by the start of its path; the first match wins. */
const BY_PATH: readonly [prefix: string, icon: BackdropIcon][] = [
  ['/cook', POT],
  ['/plans', CALENDAR],
  ['/dishes', COOKBOOK],
  ['/lab', FLASK],
  ['/ingredients', BASIL],
  ['/menus', MENU_CARD],
  ['/orders', SERVICE_BELL],
  ['/prices', PRICE_TAG],
  ['/stores', BASKET],
];

/** The icon for the page at `pathname`, or null for a page without one. */
export function backdropIconFor(pathname: string): BackdropIcon | null {
  const match = BY_PATH.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  return match ? match[1] : null;
}
