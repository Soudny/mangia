import type { UpdateIngredientCommand } from '@mangia/contracts/ingredients';
import { ValidationError } from '../../../shared/errors/app-error.js';
import type { IngredientChanges } from '../ingredients.repository.js';

type Names = { nameHr: string | null; nameEn: string | null };

/**
 * What to write for an ingredient's changes: a name set to null is worked out again from the other, so the changes
 * may not leave it with neither.
 */
export function ingredientChanges(current: Names, changes: UpdateIngredientCommand): IngredientChanges {
  const nameHr = changes.nameHr === undefined ? current.nameHr : changes.nameHr;
  const nameEn = changes.nameEn === undefined ? current.nameEn : changes.nameEn;
  if (nameHr === null && nameEn === null) {
    throw ValidationError.invalidInput([{ path: 'nameHr', message: 'Keep one of its names' }]);
  }
  return changes;
}

/** The names among the changes that the cook gave, which may not be another ingredient's. */
export const givenNames = (changes: IngredientChanges): string[] =>
  [changes.nameHr, changes.nameEn].filter((name): name is string => typeof name === 'string');

/** Whether the changes leave a name to be worked out. */
export const needsTranslation = (changes: IngredientChanges): boolean => changes.nameHr === null || changes.nameEn === null;
