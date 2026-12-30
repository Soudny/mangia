import { useState } from 'react';
import type { RevisionRecipe } from '@mangia/contracts/dishes';
import { useReviseVersion } from '../api/use-revise-version';

type Options<Snapshot> = {
  versionId: number;
  /** The recipe as it is being edited. */
  recipe: () => RevisionRecipe;
  /** Puts the revised recipe in the form. */
  apply: (recipe: RevisionRecipe) => void;
  /** Everything in the form, to go back to with `restore`. */
  snapshot: () => Snapshot;
  restore: (snapshot: Snapshot) => void;
};

/** Changes the recipe being edited as the cook asks in their own words. Nothing is saved, and the last change can be undone. */
export function useRecipeRevision<Snapshot>({ versionId, recipe, apply, snapshot, restore }: Options<Snapshot>) {
  const revise = useReviseVersion();
  const [request, setRequest] = useState('');
  const [before, setBefore] = useState<{ form: Snapshot; request: string } | null>(null);
  const canSend = request.trim() !== '' && !revise.isPending;
  return {
    request,
    changeRequest: setRequest,
    canSend,
    isRevising: revise.isPending,
    /** What was changed, or why nothing was. */
    reply: revise.data?.reply ?? null,
    error: revise.error,
    send: () => {
      if (!canSend) return;
      const form = snapshot();
      setBefore(null);
      revise.mutate(
        { id: versionId, query: { request, recipe: recipe() } },
        {
          onSuccess: (revision) => {
            if (!revision.isChanged) return;
            apply(revision.recipe);
            setBefore({ form, request });
            setRequest('');
          },
        },
      );
    },
    canUndo: before !== null,
    undo: () => {
      if (!before) return;
      restore(before.form);
      setRequest(before.request);
      setBefore(null);
      revise.reset();
    },
  };
}

export type RecipeRevisionState = ReturnType<typeof useRecipeRevision>;
