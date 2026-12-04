import { COURSES, isRecipeUnit, type Course } from '@mangia/contracts/cookbook';
import type { DraftIngredient, RecipeDraft } from '@mangia/contracts/dishes';
import { imageToken, splitImages } from '@mangia/contracts/images';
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
  /** The photo of the finished dish the source shows, or null. */
  imageUrl: string | null;
  /** The method, each step with the photo the source shows for it, or null. */
  steps: ExtractedStep[];
};

export type ExtractedStep = { text: string; imageUrl: string | null };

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

/** A web address the source gave for a photo, or null when it is not one. */
export function photoUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.href.length <= 2000 ? url.href : null;
  } catch {
    return null;
  }
}

/** Numbered steps, each with its photo at the end of its line. Text that looks like a photo is not taken for one. */
export function formatSteps(steps: readonly ExtractedStep[]): string {
  return steps
    .map((step) => ({ text: splitImages(stripNumbering(step.text)).text.replaceAll(/\s+/g, ' ').trim(), url: photoUrl(step.imageUrl) }))
    .filter((step) => step.text !== '')
    .map(({ text, url }, index) => `${String(index + 1)}. ${text}${url ? ` ${imageToken({ kind: 'url', url })}` : ''}`)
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

/** The draft of a read recipe; `fallbackImageUrl` is the dish's photo when the reader found none (the page's own, a video's thumbnail). */
export function toRecipeDraft(
  extraction: RecipeExtraction,
  catalogue: CookbookCatalogue,
  fallbackImageUrl: string | null = null,
): RecipeDraft {
  return {
    name: extraction.name.trim().slice(0, MAX_NAME),
    description: textOrNull(extraction.description, MAX_DESCRIPTION),
    servings: validServings(extraction.servings),
    course: validCourse(extraction.course),
    imageUrl: photoUrl(extraction.imageUrl) ?? photoUrl(fallbackImageUrl),
    instructions: formatSteps(extraction.steps),
    ingredients: extraction.ingredients
      .filter((ingredient) => ingredient.name.trim() !== '')
      .slice(0, MAX_LINES)
      .map((ingredient) => toDraftIngredient(ingredient, catalogue)),
  };
}

export const hasRecipe = (extraction: RecipeExtraction): boolean =>
  extraction.isRecipe &&
  clean(extraction.steps.map((step) => step.text)).length + clean(extraction.ingredients.map((item) => item.name)).length > 0;
