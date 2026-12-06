import type { NamedRef, Ref } from '@mangia/contracts/cookbook';
import type { ChoiceMade, DishSuggestion, MenuSuggestion } from '@mangia/contracts/plan';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';
import { dishLead } from '../../../shared/cookbook-graph/lead-time.js';
import { isCookable, mainVersionOf, type ResolvedChoice } from './resolve.js';
import type { MenuPicks, RankedDish } from './suggest.js';

const UNKNOWN_NAME = '?';

const refName = (graph: CookbookGraph, ref: Ref): string =>
  (ref.type === 'ingredient' ? graph.ingredients.get(ref.id)?.name : graph.dishes.get(ref.id)?.name) ?? UNKNOWN_NAME;

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

export const ingredientRefs = (graph: CookbookGraph, ids: Iterable<number>): NamedRef[] =>
  [...ids].map((id): NamedRef => ({ type: 'ingredient', id, name: refName(graph, { type: 'ingredient', id }) })).sort(byName);

export const choiceView = (graph: CookbookGraph, choice: ResolvedChoice): ChoiceMade => ({
  ...choice,
  ref: { ...choice.ref, name: refName(graph, choice.ref) },
});

export const toDishSuggestion = (graph: CookbookGraph, { id, name, resolution }: RankedDish): DishSuggestion => ({
  id,
  name,
  course: graph.dishes.get(id)?.course ?? null,
  servings: mainVersionOf(graph, graph.dishes.get(id))?.servings ?? null,
  isCookable: isCookable(resolution),
  missing: ingredientRefs(graph, resolution.missing),
  quality: resolution.quality,
  choices: resolution.choices.map((choice) => choiceView(graph, choice)),
  problem: resolution.problem,
  leadMinutes: dishLead(graph, id),
  versions: versionChoices(graph, id),
});

const versionChoices = (graph: CookbookGraph, dishId: number): DishSuggestion['versions'] => {
  const dish = graph.dishes.get(dishId);
  if (!dish) return [];
  return dish.versionIds.map((versionId) => ({
    id: versionId,
    name: graph.versions.get(versionId)?.name ?? '',
    isMain: versionId === dish.mainVersionId,
  }));
};

export const toMenuSuggestion = (graph: CookbookGraph, { picks, toBuy }: MenuPicks): MenuSuggestion => ({
  picks: picks.map((pick) => ({
    id: pick.dishId,
    name: graph.dishes.get(pick.dishId)?.name ?? UNKNOWN_NAME,
    quality: pick.quality,
    newToBuy: ingredientRefs(graph, pick.newToBuy),
  })),
  toBuy: ingredientRefs(graph, toBuy),
});
