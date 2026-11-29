import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { en, type Messages } from './messages/en';
import { hr } from './messages/hr';

export type Lang = 'en' | 'hr';
export const LANGS: Lang[] = ['hr', 'en'];

const catalogs: Record<Lang, Messages> = { en, hr };

/** "auth.signIn" style keys for every string in the catalog. */
type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];
export type MessageKey = Leaves<Messages>;
export type TFunction = (key: MessageKey, params?: Record<string, string | number>) => string;

const STORAGE_KEY = 'mangia.lang';

export function browserLang(): Lang {
  const langs = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]);
  for (const l of langs) {
    const base = l.toLowerCase().split('-')[0];
    if (base === 'hr' || base === 'bs' || base === 'sr') return 'hr';
    if (base === 'en') return 'en';
  }
  return 'hr';
}

function storedLang(): Lang | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'en' || v === 'hr' ? v : null;
  } catch {
    return null;
  }
}

export function translate(lang: Lang, key: string, params?: Record<string, string | number>): string {
  let node: unknown = catalogs[lang];
  for (const part of key.split('.')) node = (node as Record<string, unknown> | undefined)?.[part];
  let text = typeof node === 'string' ? node : key;
  if (params) for (const [k, v] of Object.entries(params)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: TFunction;
}

const I18nContext = createContext<I18nValue | null>(null);

/**
 * `fixed` pins the language (the public menu follows the guest's browser and
 * ignores the stored choice).
 */
export function I18nProvider({ children, fixed }: { children: ReactNode; fixed?: Lang }) {
  const [lang, setLangState] = useState<Lang>(() => fixed ?? storedLang() ?? browserLang());
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable */
    }
  }, []);
  const effective = fixed ?? lang;
  const value = useMemo<I18nValue>(
    () => ({ lang: effective, setLang, t: (key, params) => translate(effective, key, params) }),
    [effective, setLang],
  );
  if (typeof document !== 'undefined') document.documentElement.lang = effective;
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n outside I18nProvider');
  return ctx;
}

export function useT(): TFunction {
  return useI18n().t;
}
