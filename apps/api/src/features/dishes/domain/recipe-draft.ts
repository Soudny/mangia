import { COURSES, isRecipeUnit, type Course, type NamedRef, type Ref } from '@mangia/contracts/cookbook';
import type { DraftIngredient, RecipeDraft } from '@mangia/contracts/dishes';

/** One ingredient as the recipe reader found it. `existing` is a catalogue key (see `catalogueKey`) or null. */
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
  existing: string | null;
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

type Named = { id: number; name: string };

/** The cook's ingredients and components, which read ingredients are matched against. */
export type CookbookCatalogue = { ingredients: Named[]; components: Named[] };

const MAX_NAME = 120;
const MAX_INGREDIENT_NAME = 100;
const MAX_DESCRIPTION = 1000;
const MAX_INSTRUCTIONS = 20_000;
const MAX_SERVINGS = 1000;
const MAX_QUANTITY = 1_000_000;
const MAX_NOTE = 200;
const MAX_LINES = 100;

export const catalogueKey = (ref: Ref): string => `${ref.type === 'ingredient' ? 'i' : 'c'}${String(ref.id)}`;

export function catalogueLines(catalogue: CookbookCatalogue): string[] {
  return [
    ...catalogue.ingredients.map((item) => `${catalogueKey({ type: 'ingredient', id: item.id })}: ${item.name}`),
    ...catalogue.components.map((item) => `${catalogueKey({ type: 'component', id: item.id })}: ${item.name} (component)`),
  ];
}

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

function byKey(key: string | null, catalogue: CookbookCatalogue): NamedRef | null {
  const found = key?.trim().match(/^([ic])(\d+)$/);
  if (!found) return null;
  const type = found[1] === 'i' ? 'ingredient' : 'component';
  const id = Number(found[2]);
  const item = (type === 'ingredient' ? catalogue.ingredients : catalogue.components).find((entry) => entry.id === id);
  return item ? { type, id, name: item.name } : null;
}

function byName(name: string, catalogue: CookbookCatalogue): NamedRef | null {
  const wanted = name.trim().toLowerCase();
  const ingredient = catalogue.ingredients.find((entry) => entry.name.toLowerCase() === wanted);
  if (ingredient) return { type: 'ingredient', ...ingredient };
  const component = catalogue.components.find((entry) => entry.name.toLowerCase() === wanted);
  return component ? { type: 'component', ...component } : null;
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
    match: byKey(ingredient.existing, catalogue) ?? byName(name, catalogue),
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
