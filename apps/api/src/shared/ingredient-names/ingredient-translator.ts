/** An ingredient name in both of the app's languages. */
export type TranslatedName = { hr: string; en: string };

/**
 * Names grocery ingredients in Croatian and English, as a shopper would look for them in a Croatian store. The Nest
 * provider token is the class itself.
 */
export abstract class IngredientTranslator {
  abstract get isConfigured(): boolean;

  /** Both names of each of `names`, in the same order. */
  abstract translate(names: readonly string[]): Promise<TranslatedName[]>;
}
