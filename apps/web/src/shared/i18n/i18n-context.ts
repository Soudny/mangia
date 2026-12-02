import { createContext } from 'react';
import type { Lang, TFunction } from './translate';

export type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: TFunction;
};

export const I18nContext = createContext<I18nValue | null>(null);
