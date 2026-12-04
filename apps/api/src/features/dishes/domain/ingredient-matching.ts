import type { NamedRef } from '@mangia/contracts/cookbook';
import type { CookLanguage, DraftIngredient, DraftRecipeIngredient } from '@mangia/contracts/dishes';
import { ingredientNames } from '@mangia/contracts/ingredients';
import { byKey, catalogueKey, type CookbookCatalogue } from './catalogue.js';

export const MAX_CANDIDATES = 3;
const MAX_INGREDIENT_NAME = 100;

/** An ingredient of a read recipe that matched nothing by name, as the matcher sees it. */
export type IngredientToMatch = { index: number; name: string; note: string | null; isComponent: boolean };

/**
 * What the matcher made of one ingredient: the catalogue key of what the cook has that is the same thing (or null),
 * keys of things it may be, and its name in the cook's language.
 */
export type MatchVerdict = { index: number; existing: string | null; possible: string[]; name: string };

/** What the matcher works with: the cook's catalogue, and the app's language for when the catalogue does not tell. */
export type MatchContext = { catalogue: CookbookCatalogue; language: CookLanguage | null };

/** Lower case, without accents or extra spaces, so "Češnjak " and "cesnjak" are the same name. */
export const normalizeName = (name: string): string =>
  name.normalize('NFD').replaceAll(/\p{M}/gu, '').replaceAll('đ', 'd').replaceAll('Đ', 'D').toLowerCase().replaceAll(/\s+/g, ' ').trim();

/**
 * What the cook has under the same name, ignoring case and accents; an ingredient before a component. An ingredient
 * matches by its Croatian or English name too, so "peanut butter" finds "Kikiriki maslac".
 */
export function byName(name: string, catalogue: CookbookCatalogue): NamedRef | null {
  const wanted = normalizeName(name);
  if (wanted === '') return null;
  const ingredient = catalogue.ingredients.find((entry) => ingredientNames(entry).some((known) => normalizeName(known) === wanted));
  if (ingredient) return { type: 'ingredient', id: ingredient.id, name: ingredient.name };
  const component = catalogue.components.find((entry) => normalizeName(entry.name) === wanted);
  return component ? { type: 'component', ...component } : null;
}

export const isEmptyCatalogue = (catalogue: CookbookCatalogue): boolean =>
  catalogue.ingredients.length === 0 && catalogue.components.length === 0;

/**
 * The ingredients the matcher should look at: those not already matched by name. None when there is nothing to
 * match against and no language to name new ones in.
 */
export function ingredientsToMatch(
  ingredients: readonly DraftRecipeIngredient[],
  { catalogue, language }: MatchContext,
): IngredientToMatch[] {
  if (isEmptyCatalogue(catalogue) && language === null) return [];
  return ingredients.flatMap((ingredient, index) =>
    ingredient.match ? [] : [{ index, name: ingredient.name, note: ingredient.note, isComponent: ingredient.newType === 'component' }],
  );
}

function candidatesFrom(keys: readonly string[], match: NamedRef | null, catalogue: CookbookCatalogue): NamedRef[] {
  const seen = new Set(match ? [catalogueKey(match)] : []);
  const candidates: NamedRef[] = [];
  for (const key of keys) {
    const ref = byKey(key, catalogue);
    if (!ref || seen.has(catalogueKey(ref))) continue;
    seen.add(catalogueKey(ref));
    candidates.push(ref);
  }
  return candidates.slice(0, MAX_CANDIDATES);
}

function withVerdict<T extends DraftRecipeIngredient>(ingredient: T, verdict: MatchVerdict, catalogue: CookbookCatalogue): T {
  const name = verdict.name.trim().slice(0, MAX_INGREDIENT_NAME) || ingredient.name;
  const match = byKey(verdict.existing, catalogue) ?? byName(name, catalogue);
  return {
    ...ingredient,
    name,
    sourceName: normalizeName(name) === normalizeName(ingredient.name) ? null : ingredient.name,
    match,
    candidates: candidatesFrom(verdict.possible, match, catalogue),
  };
}

/** The ingredients with what the matcher found; one it said nothing about, or already matched, stays as it was. */
export function applyMatches<T extends DraftRecipeIngredient>(
  ingredients: readonly T[],
  verdicts: readonly MatchVerdict[],
  catalogue: CookbookCatalogue,
): T[] {
  const byIndex = new Map(verdicts.map((verdict) => [verdict.index, verdict]));
  return ingredients.map((ingredient, index) => {
    const verdict = byIndex.get(index);
    return verdict && !ingredient.match ? withVerdict(ingredient, verdict, catalogue) : ingredient;
  });
}

/** Every ingredient of a draft, its components' own after its own, so they are matched in one go. */
export const allIngredients = (ingredients: readonly DraftIngredient[]): DraftRecipeIngredient[] => [
  ...ingredients.map(({ recipe: _recipe, ...ingredient }) => ingredient),
  ...ingredients.flatMap((ingredient) => ingredient.recipe?.ingredients ?? []),
];

/** The draft's ingredients again, from all of them as `allIngredients` lists them. */
export function fromAllIngredients(ingredients: readonly DraftIngredient[], all: readonly DraftRecipeIngredient[]): DraftIngredient[] {
  let next = ingredients.length;
  const take = (count: number) => {
    const taken = all.slice(next, next + count);
    next += count;
    return taken;
  };
  return ingredients.map((ingredient, index) => ({
    ...ingredient,
    ...all[index],
    recipe: ingredient.recipe ? { ...ingredient.recipe, ingredients: take(ingredient.recipe.ingredients.length) } : null,
  }));
}
