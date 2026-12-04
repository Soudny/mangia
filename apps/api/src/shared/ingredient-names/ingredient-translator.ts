import type { Lang } from '@mangia/contracts/common';

/** An ingredient name in both of the app's languages. */
export type TranslatedName = { hr: string; en: string };

/** A name the cook gave, and the language they gave it in. */
export type KnownName = { name: string; lang: Lang };

/**
 * Names grocery ingredients in Croatian and English, as a shopper would look for them in a Croatian store. The Nest
 * provider token is the class itself.
 */
export abstract class IngredientTranslator {
  abstract get isConfigured(): boolean;

  /** Both names of each of `names`, in the same order: the given one as it is, and the other translated. */
  abstract translate(names: readonly KnownName[]): Promise<TranslatedName[]>;
}
