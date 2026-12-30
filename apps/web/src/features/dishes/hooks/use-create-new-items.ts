import type { NamedRef } from '@mangia/contracts/cookbook';
import { useCreateIngredient } from '../api/use-create-ingredient';
import type { DraftLine } from '../model/draft-lines';
import { newItemsIn, withCreated } from '../model/new-items';

/**
 * Creates the new ingredients a revised recipe names, one after another, as it is saved. `onProgress` gets the lines
 * after each, so saving again after a failure does not create one twice.
 */
export function useCreateNewItems(onProgress: (lines: DraftLine[]) => void) {
  const createIngredient = useCreateIngredient();
  const createAll = (lines: DraftLine[], onDone: (lines: DraftLine[]) => void) => {
    const [next] = newItemsIn(lines);
    if (!next) {
      onDone(lines);
      return;
    }
    createIngredient.mutate(next, {
      onSuccess: ({ id }) => {
        const ref: NamedRef = { type: 'ingredient', id, name: next.name };
        const filled = withCreated(lines, next.name, ref);
        onProgress(filled);
        createAll(filled, onDone);
      },
    });
  };
  return { createAll, isCreating: createIngredient.isPending, error: createIngredient.error };
}
