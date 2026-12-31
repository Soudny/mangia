import type { Lang } from '@mangia/contracts/common';
import type { IngredientCategory } from '@mangia/contracts/ingredients';

/** An ingredient name in both of the app's languages, and where in the store it is found (null when not worked out). */
export type TranslatedName = { hr: string; en: string; category: IngredientCategory | null };

/** A name the cook gave, and the language they gave it in. */
export type KnownName = { name: string; lang: Lang };

/**
 * Names grocery ingredients in Croatian and English, as a shopper would look for them in a Croatian store, and says
 * where in the store each is. The Nest provider token is the class itself.
 */
export abstract class IngredientTranslator {
  abstract get isConfigured(): boolean;

  /** Both names of each of `names`, in the same order: the given one as it is, the other translated, and its category. */
  abstract translate(names: readonly KnownName[]): Promise<TranslatedName[]>;
}
