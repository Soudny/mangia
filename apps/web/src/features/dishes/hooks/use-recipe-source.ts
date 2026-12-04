import { useState } from 'react';
import { useI18n } from '@/shared/i18n/use-i18n';
import { ReadRecipeSourceQuery, type RecipeDraft } from '@mangia/contracts/dishes';
import { useReadRecipeSource } from '../api/use-read-recipe-source';

export type RecipeSourceMode = ReadRecipeSourceQuery['kind'];

export function useRecipeSource(onDraft: (draft: RecipeDraft) => void) {
  const { lang } = useI18n();
  const readSource = useReadRecipeSource();
  const [mode, setMode] = useState<RecipeSourceMode>('url');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const source = ReadRecipeSourceQuery.safeParse(
    mode === 'url' ? { kind: 'url', url, language: lang } : { kind: 'text', text, language: lang },
  );

  return {
    mode,
    changeMode: (next: RecipeSourceMode) => {
      setMode(next);
      readSource.reset();
    },
    url,
    changeUrl: setUrl,
    text,
    changeText: setText,
    canRead: source.success && !readSource.isPending,
    isReading: readSource.isPending,
    isFilled: readSource.isSuccess,
    error: readSource.error,
    read: () => {
      if (source.success) readSource.mutate(source.data, { onSuccess: onDraft });
    },
  };
}
