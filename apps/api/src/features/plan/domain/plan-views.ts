import type { DishName, NamedRef, Ref } from '@mangia/contracts/cookbook';
import type { ChoiceMade, DishSuggestion, MenuSuggestion, UnlockHint } from '@mangia/contracts/plan';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';
import { isCookable, type ResolvedChoice } from './resolve.js';
import type { Hint, MenuPicks, RankedDish } from './suggest.js';

const UNKNOWN_NAME = '?';

const refName = (graph: CookbookGraph, ref: Ref): string =>
  (ref.type === 'ingredient' ? graph.ingredients.get(ref.id)?.name : graph.dishes.get(ref.id)?.name) ?? UNKNOWN_NAME;

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

export const ingredientRefs = (graph: CookbookGraph, ids: Iterable<number>): NamedRef[] =>
  [...ids].map((id): NamedRef => ({ type: 'ingredient', id, name: refName(graph, { type: 'ingredient', id }) })).sort(byName);

const dishNames = (graph: CookbookGraph, ids: readonly number[]): DishName[] =>
  ids.map((id) => ({ id, name: graph.dishes.get(id)?.name ?? UNKNOWN_NAME })).sort(byName);

const choiceView = (graph: CookbookGraph, choice: ResolvedChoice): ChoiceMade => ({
  ...choice,
  ref: { ...choice.ref, name: refName(graph, choice.ref) },
});

export const toDishSuggestion = (graph: CookbookGraph, { id, name, resolution }: RankedDish): DishSuggestion => ({
  id,
  name,
  isCookable: isCookable(resolution),
  missing: ingredientRefs(graph, resolution.missing),
  quality: resolution.quality,
  choices: resolution.choices.map((choice) => choiceView(graph, choice)),
  problem: resolution.problem,
});

export const toUnlockHint = (graph: CookbookGraph, hint: Hint): UnlockHint => ({
  ingredient: { type: 'ingredient', id: hint.ingredientId, name: refName(graph, { type: 'ingredient', id: hint.ingredientId }) },
  unlocks: dishNames(graph, hint.unlocks),
});

export const toMenuSuggestion = (graph: CookbookGraph, { picks, toBuy }: MenuPicks): MenuSuggestion => ({
  picks: picks.map((pick) => ({
    id: pick.dishId,
    name: graph.dishes.get(pick.dishId)?.name ?? UNKNOWN_NAME,
    quality: pick.quality,
    newToBuy: ingredientRefs(graph, pick.newToBuy),
  })),
  toBuy: ingredientRefs(graph, toBuy),
});
