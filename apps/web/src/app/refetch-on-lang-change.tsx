import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useI18n } from '@/shared/i18n/use-i18n';

/** Refetches everything when the cook switches language: the API names ingredients in the UI's language. */
export function RefetchOnLangChange() {
  const { lang } = useI18n();
  const queryClient = useQueryClient();
  const fetchedIn = useRef(lang);
  useEffect(() => {
    if (fetchedIn.current === lang) return;
    fetchedIn.current = lang;
    void queryClient.invalidateQueries();
  }, [lang, queryClient]);
  return null;
}
