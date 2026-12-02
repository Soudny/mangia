import type { ReadRecipeSourceQuery } from '@mangia/contracts/dishes';
import type { CookbookCatalogue, RecipeExtraction } from '../domain/recipe-draft.js';

/**
 * Reads a recipe out of a link or a pasted text. For a video link, `transcript` holds what is said in it
 * (null when there is none). Ingredients are matched against the cook's `catalogue`.
 * The Nest provider token is the class itself.
 */
export abstract class RecipeReader {
  abstract read(source: ReadRecipeSourceQuery, transcript: string | null, catalogue: CookbookCatalogue): Promise<RecipeExtraction>;
}
