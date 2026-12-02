import { en, type Messages } from './messages/en';
import { hr } from './messages/hr';

export const LANGS = ['hr', 'en'] as const;
export type Lang = (typeof LANGS)[number];

const catalogs: Record<Lang, Messages> = { en, hr };

type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<Messages>;
export type MessageParams = Record<string, string | number>;
export type TFunction = (key: MessageKey, params?: MessageParams) => string;

const CROATIAN_LIKE = new Set(['hr', 'bs', 'sr']);

export function browserLang(): Lang {
  for (const language of navigator.languages) {
    const base = language.toLowerCase().split('-', 1)[0] ?? '';
    if (CROATIAN_LIKE.has(base)) return 'hr';
    if (base === 'en') return 'en';
  }
  return 'hr';
}

const lookup = (lang: Lang, key: string): unknown =>
  key
    .split('.')
    .reduce<unknown>(
      (node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined),
      catalogs[lang],
    );

export function translate(lang: Lang, key: string, params: MessageParams = {}): string {
  const found = lookup(lang, key);
  const text = typeof found === 'string' ? found : key;
  return Object.entries(params).reduce((result, [name, value]) => result.replaceAll(`{${name}}`, String(value)), text);
}
