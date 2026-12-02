import { useState } from 'react';
import type { PantryDetails } from '@mangia/contracts/plan';
import { useSetPantry } from '../api/use-set-pantry';
import { toggleInSet } from '../model/toggle-id';

export function usePantryEditor(initial: PantryDetails) {
  const setPantry = useSetPantry();
  const [ingredientIds, setIngredientIds] = useState<ReadonlySet<number>>(() => new Set(initial.ingredientIds));
  const [componentIds, setComponentIds] = useState<ReadonlySet<number>>(() => new Set(initial.componentIds));
  const [isDirty, setIsDirty] = useState(false);
  const [wasSaved, setWasSaved] = useState(false);

  const markChanged = () => {
    setIsDirty(true);
    setWasSaved(false);
    setPantry.reset();
  };

  return {
    ingredientIds,
    componentIds,
    isDirty,
    wasSaved,
    isSaving: setPantry.isPending,
    error: setPantry.error,
    toggleIngredient: (id: number) => {
      setIngredientIds((current) => toggleInSet(current, id));
      markChanged();
    },
    toggleComponent: (id: number) => {
      setComponentIds((current) => toggleInSet(current, id));
      markChanged();
    },
    save: () => {
      setPantry.mutate(
        { ingredientIds: [...ingredientIds], componentIds: [...componentIds] },
        {
          onSuccess: () => {
            setIsDirty(false);
            setWasSaved(true);
          },
        },
      );
    },
  };
}
