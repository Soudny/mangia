import { COURSES, isRecipeUnit, type Course } from '@mangia/contracts/cookbook';
import type { DraftComponentRecipe, DraftIngredient, DraftRecipeIngredient, RecipeDraft, WaitLanguage } from '@mangia/contracts/dishes';
import type { CookbookCatalogue } from './catalogue.js';
import { formatSteps, photoUrl, validMinutes, type ExtractedStep } from './draft-steps.js';
import { byName, normalizeName } from './ingredient-matching.js';
import { withCelsius } from './metric.js';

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
  /** The photo of the finished dish the source shows, or null. */
  imageUrl: string | null;
  /** The method, each step with the photo the source shows for it, or null. */
  steps: ExtractedStep[];
  /** How long before it is eaten it has to be made, or null. */
  makeAheadMinutes: number | null;
  /** Parts made separately with a recipe of their own (the dough of a pizza), each named by one of the ingredients. */
  components: ExtractedComponent[];
};

export type ExtractedComponent = {
  name: string;
  servings: number | null;
  makeAheadMinutes: number | null;
  ingredients: ExtractedIngredient[];
  steps: ExtractedStep[];
};

/**
 * What a draft is made with besides the extraction: the page's dish photo when the reader found none, and the
 * language waits are written in.
 */
export type DraftOptions = { fallbackImageUrl?: string | null; language?: WaitLanguage | null };

const MAX_NAME = 120;
const MAX_INGREDIENT_NAME = 100;
const MAX_DESCRIPTION = 1000;
const MAX_SERVINGS = 1000;
const MAX_QUANTITY = 1_000_000;
const MAX_NOTE = 200;
const MAX_LINES = 100;

const clean = (items: readonly string[]) => items.map((item) => item.trim()).filter((item) => item.length > 0);

const textOrNull = (text: string | null, max: number) => {
  const trimmed = text?.trim().slice(0, max) ?? '';
  return trimmed === '' ? null : trimmed;
};

const validQuantity = (quantity: number | null) =>
  quantity !== null && Number.isFinite(quantity) && quantity > 0 && quantity <= MAX_QUANTITY ? quantity : null;

function toDraftIngredient(ingredient: ExtractedIngredient, catalogue: CookbookCatalogue): DraftRecipeIngredient {
  const name = ingredient.name.trim().slice(0, MAX_INGREDIENT_NAME);
  const note = [ingredient.isEstimate ? '~' : '', withCelsius(ingredient.note?.trim() ?? '')].join(' ');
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

const draftIngredients = (ingredients: readonly ExtractedIngredient[], catalogue: CookbookCatalogue) =>
  ingredients
    .filter((ingredient) => ingredient.name.trim() !== '')
    .slice(0, MAX_LINES)
    .map((ingredient) => toDraftIngredient(ingredient, catalogue));

const toComponentRecipe = (component: ExtractedComponent, catalogue: CookbookCatalogue, language: WaitLanguage): DraftComponentRecipe => ({
  servings: validServings(component.servings),
  makeAheadMinutes: validMinutes(component.makeAheadMinutes),
  instructions: formatSteps(component.steps, language),
  ingredients: draftIngredients(component.ingredients, catalogue),
});

/** A line for a component the recipe makes but its ingredients do not name. */
const componentLine = (component: ExtractedComponent): ExtractedIngredient => ({
  name: component.name,
  quantity: null,
  unit: null,
  note: null,
  isEstimate: false,
  isComponent: true,
  isEitherWay: false,
  isStaple: false,
});

/**
 * The ingredients with the recipes of the components the recipe makes, each on the line that names it. One no line
 * names gets a line of its own, first, as it is made first.
 */
function withComponents(extraction: RecipeExtraction, catalogue: CookbookCatalogue, language: WaitLanguage): DraftIngredient[] {
  const components = extraction.components.filter(
    (component) => component.name.trim() !== '' && component.steps.some((step) => step.text.trim() !== ''),
  );
  const componentsByName = new Map(components.map((component) => [normalizeName(component.name), component]));
  const named = new Set(extraction.ingredients.map((ingredient) => normalizeName(ingredient.name)));
  const lines = [
    ...components.filter((component) => !named.has(normalizeName(component.name))).map(componentLine),
    ...extraction.ingredients,
  ];
  const used = new Set<string>();
  return draftIngredients(lines, catalogue).map((ingredient) => {
    const key = normalizeName(ingredient.name);
    const component = used.has(key) ? undefined : componentsByName.get(key);
    if (!component) return { ...ingredient, recipe: null };
    used.add(key);
    return { ...ingredient, newType: 'component', isStaple: false, recipe: toComponentRecipe(component, catalogue, language) };
  });
}

/** The draft of a read recipe. */
export function toRecipeDraft(extraction: RecipeExtraction, catalogue: CookbookCatalogue, options: DraftOptions = {}): RecipeDraft {
  const language = options.language ?? 'en';
  return {
    name: extraction.name.trim().slice(0, MAX_NAME),
    description: textOrNull(extraction.description, MAX_DESCRIPTION),
    servings: validServings(extraction.servings),
    course: validCourse(extraction.course),
    imageUrl: photoUrl(extraction.imageUrl) ?? photoUrl(options.fallbackImageUrl ?? null),
    instructions: formatSteps(extraction.steps, language),
    makeAheadMinutes: validMinutes(extraction.makeAheadMinutes),
    ingredients: withComponents(extraction, catalogue, language),
  };
}

export const hasRecipe = (extraction: Pick<RecipeExtraction, 'isRecipe' | 'steps' | 'ingredients'>): boolean =>
  extraction.isRecipe &&
  clean(extraction.steps.map((step) => step.text)).length + clean(extraction.ingredients.map((item) => item.name)).length > 0;
