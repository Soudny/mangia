import type { IngredientToMatch, MatchContext, MatchVerdict } from '../domain/ingredient-matching.js';

/**
 * Finds which of a read recipe's ingredients the cook already has, across languages and synonyms, and names the
 * rest in the cook's language. The Nest provider token is the class itself.
 */
export abstract class IngredientMatcher {
  abstract match(ingredients: readonly IngredientToMatch[], context: MatchContext): Promise<MatchVerdict[]>;
}
