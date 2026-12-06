import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { api } from '@/shared/api/api-client';
import { meKeys } from '@/shared/api/query-keys';
import { useI18n } from '@/shared/i18n/use-i18n';
import { Me } from '@mangia/contracts/auth';
import type { Lang } from '@mangia/contracts/common';

/**
 * Keeps the app's language with the cook's account. When they sign in, the language they picked before is applied
 * (on any device); after that, switching it saves it. A cook who never picked one keeps the app's and has it saved.
 */
export function useUserLang(isSignedIn: boolean) {
  const { lang, setLang } = useI18n();
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: meKeys.me(), queryFn: () => api.get('/me', Me), enabled: isSignedIn, staleTime: Infinity });
  const { mutate: save, isPending: isSaving } = useMutation({
    mutationFn: (next: Lang) => api.command('PUT', '/me/lang', { lang: next }),
    onSuccess: (_result, next) => {
      queryClient.setQueryData<Me>(meKeys.me(), (old) => (old ? { ...old, lang: next } : old));
    },
  });
  const hasApplied = useRef(false);
  const saved = me.data?.lang;

  useEffect(() => {
    if (saved === undefined) return;
    if (!hasApplied.current) {
      hasApplied.current = true;
      if (saved !== null && saved !== lang) {
        setLang(saved);
        return;
      }
    }
    if (saved !== lang && !isSaving) save(lang);
  }, [saved, lang, isSaving, save, setLang]);
}
