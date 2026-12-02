import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nContext, type I18nValue } from './i18n-context';
import { readStoredLang, storeLang } from './stored-lang';
import { browserLang, translate, type Lang } from './translate';

type Props = { children: ReactNode; fixedLang?: Lang };

export function I18nProvider({ children, fixedLang }: Props) {
  const [chosenLang, setChosenLang] = useState<Lang>(() => readStoredLang() ?? browserLang());
  const lang = fixedLang ?? chosenLang;

  const setLang = useCallback((next: Lang) => {
    setChosenLang(next);
    storeLang(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18nValue>(() => ({ lang, setLang, t: (key, params) => translate(lang, key, params) }), [lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
