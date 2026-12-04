import { DEFAULT_LANG, type Lang } from '@mangia/contracts/common';

let current: Lang = DEFAULT_LANG;

/** The language API requests ask for: the UI's, so the API names ingredients in it. */
export const requestLang = (): Lang => current;

export const setRequestLang = (lang: Lang): void => {
  current = lang;
};
