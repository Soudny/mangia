import type { CookLanguage, ReviseVersionQuery } from '@mangia/contracts/dishes';
import type { CookbookCatalogue } from '../domain/catalogue.js';
import type { RevisedRecipe } from '../domain/recipe-revision.js';

/** What the reviser works with: the dish's name, what the cook has, and the language to reply to them in. */
export type RevisionContext = { dishName: string; catalogue: CookbookCatalogue; language: CookLanguage };

/** Changes a recipe the way its cook asks, ingredients and method together. The Nest provider token is the class itself. */
export abstract class RecipeReviser {
  abstract revise(query: ReviseVersionQuery, context: RevisionContext): Promise<RevisedRecipe>;
}
