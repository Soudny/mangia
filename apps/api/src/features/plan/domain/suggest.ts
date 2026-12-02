import type { Tier } from '@mangia/contracts/cookbook';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';
import { createResolver, isCookable, reachableIngredients, TIER_RANK, type Pantry, type Resolution } from './resolve.js';

export type RankedDish = {
  id: number;
  name: string;
  resolution: Resolution;
};

export type Hint = {
  ingredientId: number;
  unlocks: number[];
};

export type MenuPick = {
  dishId: number;
  quality: Tier;
  newToBuy: number[];
};

export type MenuPicks = { picks: MenuPick[]; toBuy: number[] };

const DEFAULT_HINT_LIMIT = 10;

const withIngredients = (pantry: Pantry, extra: Iterable<number>): Pantry => ({
  ...pantry,
  ingredientIds: new Set([...pantry.ingredientIds, ...extra]),
});

const compareRanked = (a: RankedDish, b: RankedDish): number =>
  Number(a.resolution.problem !== null) - Number(b.resolution.problem !== null) ||
  Number(isCookable(b.resolution)) - Number(isCookable(a.resolution)) ||
  a.resolution.missing.size - b.resolution.missing.size ||
  TIER_RANK[a.resolution.quality] - TIER_RANK[b.resolution.quality] ||
  a.name.localeCompare(b.name);

export function rankDishes(dishes: readonly RankedDish[]): RankedDish[] {
  return [...dishes].sort(compareRanked);
}

export function suggestDishes(graph: CookbookGraph, pantry: Pantry, dishIds: readonly number[]): RankedDish[] {
  const { resolveDish } = createResolver(graph, pantry);
  return rankDishes(
    dishIds.flatMap((id) => {
      const dish = graph.dishes.get(id);
      return dish ? [{ id, name: dish.name, resolution: resolveDish(id) }] : [];
    }),
  );
}

function unlockCandidates(graph: CookbookGraph, pantry: Pantry, blockedDishIds: readonly number[]): Map<number, number[]> {
  const candidates = new Map<number, number[]>();
  const isWorthTrying = (ingredientId: number) =>
    !pantry.ingredientIds.has(ingredientId) && graph.ingredients.get(ingredientId)?.isStaple !== true;
  for (const dishId of blockedDishIds) {
    for (const ingredientId of [...reachableIngredients(graph, dishId)].filter(isWorthTrying)) {
      candidates.set(ingredientId, [...(candidates.get(ingredientId) ?? []), dishId]);
    }
  }
  return candidates;
}

export function unlockHints(graph: CookbookGraph, pantry: Pantry, dishIds: readonly number[], limit = DEFAULT_HINT_LIMIT): Hint[] {
  const { resolveDish } = createResolver(graph, pantry);
  const blocked = dishIds.filter((id) => {
    const resolution = resolveDish(id);
    return resolution.problem === null && resolution.missing.size > 0;
  });

  const hints: Hint[] = [];
  for (const [ingredientId, dishes] of unlockCandidates(graph, pantry, blocked)) {
    const withIt = createResolver(graph, withIngredients(pantry, [ingredientId]));
    const unlocks = dishes.filter((id) => isCookable(withIt.resolveDish(id)));
    if (unlocks.length > 0) hints.push({ ingredientId, unlocks });
  }
  const name = (id: number) => graph.ingredients.get(id)?.name ?? '';
  return hints
    .sort((a, b) => b.unlocks.length - a.unlocks.length || name(a.ingredientId).localeCompare(name(b.ingredientId)))
    .slice(0, limit);
}

type Candidate = { id: number; name: string; resolution: Resolution };

const isBetterPick = (candidate: Candidate, best: Candidate | null): boolean => {
  if (!best) return true;
  const missingDiff = candidate.resolution.missing.size - best.resolution.missing.size;
  if (missingDiff !== 0) return missingDiff < 0;
  const qualityDiff = TIER_RANK[candidate.resolution.quality] - TIER_RANK[best.resolution.quality];
  if (qualityDiff !== 0) return qualityDiff < 0;
  return candidate.name.localeCompare(best.name) < 0;
};

function bestNextPick(graph: CookbookGraph, pantry: Pantry, remaining: ReadonlySet<number>): Candidate | null {
  const { resolveDish } = createResolver(graph, pantry);
  let best: Candidate | null = null;
  for (const id of remaining) {
    const candidate = { id, name: graph.dishes.get(id)?.name ?? '', resolution: resolveDish(id) };
    if (candidate.resolution.problem === null && isBetterPick(candidate, best)) best = candidate;
  }
  return best;
}

export function suggestMenu(graph: CookbookGraph, pantry: Pantry, dishIds: readonly number[], count: number): MenuPicks {
  const toBuy: number[] = [];
  const picks: MenuPick[] = [];
  const remaining = new Set(dishIds.filter((id) => graph.dishes.has(id)));

  while (picks.length < count && remaining.size > 0) {
    const best = bestNextPick(graph, withIngredients(pantry, toBuy), remaining);
    if (!best) break;
    remaining.delete(best.id);
    const fresh = [...best.resolution.missing];
    toBuy.push(...fresh);
    picks.push({ dishId: best.id, quality: best.resolution.quality, newToBuy: fresh });
  }
  return { picks, toBuy };
}
