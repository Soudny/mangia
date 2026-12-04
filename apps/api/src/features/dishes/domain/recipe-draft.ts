import { COURSES, isRecipeUnit, type Course } from '@mangia/contracts/cookbook';
import type { DraftIngredient, RecipeDraft } from '@mangia/contracts/dishes';
import type { CookbookCatalogue } from './catalogue.js';
import { byName } from './ingredient-matching.js';

/** One ingredient as the recipe reader found it, named as the source names it. */
export type ExtractedIngredient = {
  name: string;
  quantity: number | null;
  unit: string | null;
  note: string | null;
  isEstimate: boolean;
  isComponent: boolean;
  /** Commonly both bought ready-made and made at home (bread, stock, pesto). */
  isEitherWay: boolean;
  isStaple: boolean;
};

/** What the recipe reader pulls out of a page, a video or a pasted text, before it becomes a draft. */
export type RecipeExtraction = {
  isRecipe: boolean;
  problem: string | null;
  name: string;
  description: string | null;
  servings: number | null;
  course: string | null;
  ingredients: ExtractedIngredient[];
  steps: string[];
};

const MAX_NAME = 120;
const MAX_INGREDIENT_NAME = 100;
const MAX_DESCRIPTION = 1000;
const MAX_INSTRUCTIONS = 20_000;
const MAX_SERVINGS = 1000;
const MAX_QUANTITY = 1_000_000;
const MAX_NOTE = 200;
const MAX_LINES = 100;

const clean = (items: readonly string[]) => items.map((item) => item.trim()).filter((item) => item.length > 0);

const stripNumbering = (step: string) => step.replace(/^\s*(?:step\s*)?\d+[.)]\s*/i, '');

const textOrNull = (text: string | null, max: number) => {
  const trimmed = text?.trim().slice(0, max) ?? '';
  return trimmed === '' ? null : trimmed;
};

export function formatSteps(steps: readonly string[]): string {
  return clean(steps.map(stripNumbering))
    .map((step, index) => `${index + 1}. ${step}`)
    .join('\n')
    .slice(0, MAX_INSTRUCTIONS);
}

const validQuantity = (quantity: number | null) =>
  quantity !== null && Number.isFinite(quantity) && quantity > 0 && quantity <= MAX_QUANTITY ? quantity : null;

function toDraftIngredient(ingredient: ExtractedIngredient, catalogue: CookbookCatalogue): DraftIngredient {
  const name = ingredient.name.trim().slice(0, MAX_INGREDIENT_NAME);
  const note = [ingredient.isEstimate ? '~' : '', ingredient.note?.trim() ?? ''].join(' ');
  return {
    name,
    quantity: validQuantity(ingredient.quantity),
    unit: isRecipeUnit(ingredient.unit) ? ingredient.unit : null,
    note: textOrNull(note, MAX_NOTE),
    sourceName: null,
    match: byName(name, catalogue),
    candidates: [],
    newType: ingredient.isComponent ? 'component' : 'ingredient',
    isEitherWay: ingredient.isEitherWay,
    isStaple: ingredient.isStaple && !ingredient.isComponent,
  };
}

const validServings = (servings: number | null) =>
  servings !== null && Number.isInteger(servings) && servings > 0 && servings <= MAX_SERVINGS ? servings : null;

const validCourse = (course: string | null): Course | null => COURSES.find((known) => known === course) ?? null;

export function toRecipeDraft(extraction: RecipeExtraction, catalogue: CookbookCatalogue): RecipeDraft {
  return {
    name: extraction.name.trim().slice(0, MAX_NAME),
    description: textOrNull(extraction.description, MAX_DESCRIPTION),
    servings: validServings(extraction.servings),
    course: validCourse(extraction.course),
    instructions: formatSteps(extraction.steps),
    ingredients: extraction.ingredients
      .filter((ingredient) => ingredient.name.trim() !== '')
      .slice(0, MAX_LINES)
      .map((ingredient) => toDraftIngredient(ingredient, catalogue)),
  };
}

export const hasRecipe = (extraction: RecipeExtraction): boolean =>
  extraction.isRecipe && clean(extraction.steps).length + clean(extraction.ingredients.map((item) => item.name)).length > 0;
