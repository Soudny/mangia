import { useState } from 'react';
import { ReadRecipeSourceQuery, type RecipeDraft } from '@mangia/contracts/dishes';
import { useReadRecipeSource } from '../api/use-read-recipe-source';

export type RecipeSourceMode = ReadRecipeSourceQuery['kind'];

export function useRecipeSource(onDraft: (draft: RecipeDraft) => void) {
  const readSource = useReadRecipeSource();
  const [mode, setMode] = useState<RecipeSourceMode>('url');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const source = ReadRecipeSourceQuery.safeParse(mode === 'url' ? { kind: 'url', url } : { kind: 'text', text });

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
