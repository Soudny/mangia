import { useState } from 'react';
import { useI18n } from '@/shared/i18n/use-i18n';
import type { Lang } from '@mangia/contracts/common';
import { ReadRecipeSourceQuery, type DeletedDish, type RecipeDraft } from '@mangia/contracts/dishes';
import { useReadRecipeSource } from '../api/use-read-recipe-source';
import { useSourceDeletions } from '../api/use-source-deletions';

export type RecipeSourceMode = ReadRecipeSourceQuery['kind'];

/**
 * Reads a recipe from a link or pasted text (`mode`), written in the language the cook picks (the app's, unless they
 * pick the other), and hands the draft to `onDraft`, with the link it was read from. Before reading a link it asks whether the cook deleted a dish read from it before: if so, it shows them
 * (`deletedBefore`) and reads only when the cook asks to anyway.
 */
export function useRecipeSource(mode: RecipeSourceMode, onDraft: (draft: RecipeDraft, sourceUrl: string | null) => void) {
  const { lang } = useI18n();
  const readSource = useReadRecipeSource();
  const deletions = useSourceDeletions();
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [language, setLanguage] = useState<Lang>(lang);
  const [adjustments, setAdjustments] = useState('');
  const options = { language, adjustments: adjustments.trim() || undefined };
  const source = ReadRecipeSourceQuery.safeParse(mode === 'url' ? { kind: 'url', url, ...options } : { kind: 'text', text, ...options });
  const deletedBefore: DeletedDish[] = deletions.data ?? [];
  const isBusy = readSource.isPending || deletions.isPending;

  const readNow = () => {
    if (!source.success) return;
    const query = source.data;
    readSource.mutate(query, {
      onSuccess: (draft) => {
        onDraft(draft, query.kind === 'url' ? query.url : null);
      },
    });
  };

  return {
    url,
    changeUrl: (next: string) => {
      setUrl(next);
      deletions.reset();
    },
    text,
    changeText: setText,
    /** The language the recipe is written in. */
    language,
    changeLanguage: setLanguage,
    /** What the cook wants done differently from the source, in their own words. */
    adjustments,
    changeAdjustments: setAdjustments,
    canRead: source.success && !isBusy && deletedBefore.length === 0,
    isReading: isBusy,
    isFilled: readSource.isSuccess,
    error: readSource.error ?? deletions.error,
    /** Dishes the cook deleted that were read from this link, newest first; reading waits for `readAnyway`. */
    deletedBefore,
    read: () => {
      if (!source.success) return;
      if (source.data.kind === 'text') {
        readNow();
        return;
      }
      deletions.mutate(source.data.url, {
        onSuccess: (deleted) => {
          if (deleted.length === 0) readNow();
        },
      });
    },
    readAnyway: () => {
      deletions.reset();
      readNow();
    },
    /** Forgets the last read, as when the cook picks another way to start. */
    reset: () => {
      readSource.reset();
      deletions.reset();
    },
  };
}
