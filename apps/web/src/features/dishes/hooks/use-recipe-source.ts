import { useState } from 'react';
import { useI18n } from '@/shared/i18n/use-i18n';
import { ReadRecipeSourceQuery, type RecipeDraft } from '@mangia/contracts/dishes';
import { useReadRecipeSource } from '../api/use-read-recipe-source';

export type RecipeSourceMode = ReadRecipeSourceQuery['kind'];

/** Reads a recipe from a link or pasted text (`mode`) and hands the draft to `onDraft`. */
export function useRecipeSource(mode: RecipeSourceMode, onDraft: (draft: RecipeDraft) => void) {
  const { lang } = useI18n();
  const readSource = useReadRecipeSource();
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const source = ReadRecipeSourceQuery.safeParse(
    mode === 'url' ? { kind: 'url', url, language: lang } : { kind: 'text', text, language: lang },
  );

  return {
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
    /** Forgets the last read, as when the cook picks another way to start. */
    reset: readSource.reset,
  };
}
