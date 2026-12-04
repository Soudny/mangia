import type { ReadRecipeSourceQuery } from '@mangia/contracts/dishes';
import type { PagePhotos } from '../domain/page-photos.js';
import type { RecipeExtraction } from '../domain/recipe-draft.js';

/**
 * Reads a recipe out of a link or a pasted text, naming ingredients as the source does. For a video link,
 * `transcript` holds what is said in it (null when there is none), and `photos` the photos found on a recipe page.
 * The Nest provider token is the class itself.
 */
export abstract class RecipeReader {
  abstract read(source: ReadRecipeSourceQuery, transcript: string | null, photos: PagePhotos): Promise<RecipeExtraction>;
}
