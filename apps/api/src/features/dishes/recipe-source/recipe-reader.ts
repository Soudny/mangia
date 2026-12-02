import type { ReadRecipeSourceQuery } from '@mangia/contracts/dishes';
import type { RecipeExtraction } from '../domain/recipe-draft.js';

/** Reads a recipe out of a link or a pasted text. The Nest provider token is the class itself. */
export abstract class RecipeReader {
  abstract read(source: ReadRecipeSourceQuery): Promise<RecipeExtraction>;
}
