import type { UpdateIngredientCommand } from '@mangia/contracts/ingredients';
import type { IngredientChanges } from '../ingredients.repository.js';

/**
 * What to write for an ingredient's changes. A new name makes its old translations wrong: those not given with it
 * are cleared, to be worked out again.
 */
export function ingredientChanges(changes: UpdateIngredientCommand): IngredientChanges {
  if (changes.name === undefined) return changes;
  return { ...changes, nameHr: changes.nameHr ?? null, nameEn: changes.nameEn ?? null };
}

/** Whether the changes leave a translation to be worked out. */
export const needsTranslation = (changes: IngredientChanges): boolean => changes.nameHr === null || changes.nameEn === null;
