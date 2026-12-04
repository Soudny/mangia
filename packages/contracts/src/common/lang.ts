/** The app's languages: Croatian, its first, and English. */
export const LANGS = ['hr', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export const DEFAULT_LANG: Lang = 'hr';

/** Languages close enough to Croatian that a speaker would rather have it than English. */
const CROATIAN_LIKE = new Set(['hr', 'bs', 'sr']);

/** The first of the app's languages among `languages` (most preferred first), else Croatian. */
export function pickLang(languages: readonly string[]): Lang {
  for (const language of languages) {
    const base = language.trim().toLowerCase().split('-', 1)[0] ?? '';
    if (CROATIAN_LIKE.has(base)) return 'hr';
    if (base === 'en') return 'en';
  }
  return DEFAULT_LANG;
}

/** The language an `Accept-Language` header asks for: "en-GB,en;q=0.9" is English. */
export const langFromHeader = (header: string | undefined): Lang =>
  pickLang((header ?? '').split(',').map((part) => part.split(';', 1)[0] ?? ''));
