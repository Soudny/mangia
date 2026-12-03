import type { Tier } from '@mangia/contracts/cookbook';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';
import { createResolver, isCookable, TIER_RANK, type OnHand, type Resolution } from './resolve.js';

export type RankedDish = {
  id: number;
  name: string;
  resolution: Resolution;
};

export type MenuPick = {
  dishId: number;
  quality: Tier;
  newToBuy: number[];
};

export type MenuPicks = { picks: MenuPick[]; toBuy: number[] };

const withIngredients = (onHand: OnHand, extra: Iterable<number>): OnHand => ({
  ...onHand,
  ingredientIds: new Set([...onHand.ingredientIds, ...extra]),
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

export function suggestDishes(graph: CookbookGraph, onHand: OnHand, dishIds: readonly number[]): RankedDish[] {
  const { resolveDish } = createResolver(graph, onHand);
  return rankDishes(
    dishIds.flatMap((id) => {
      const dish = graph.dishes.get(id);
      return dish ? [{ id, name: dish.name, resolution: resolveDish(id) }] : [];
    }),
  );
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

function bestNextPick(graph: CookbookGraph, onHand: OnHand, remaining: ReadonlySet<number>): Candidate | null {
  const { resolveDish } = createResolver(graph, onHand);
  let best: Candidate | null = null;
  for (const id of remaining) {
    const candidate = { id, name: graph.dishes.get(id)?.name ?? '', resolution: resolveDish(id) };
    if (candidate.resolution.problem === null && isBetterPick(candidate, best)) best = candidate;
  }
  return best;
}

export function suggestMenu(graph: CookbookGraph, onHand: OnHand, dishIds: readonly number[], count: number): MenuPicks {
  const toBuy: number[] = [];
  const picks: MenuPick[] = [];
  const remaining = new Set(dishIds.filter((id) => graph.dishes.has(id)));

  while (picks.length < count && remaining.size > 0) {
    const best = bestNextPick(graph, withIngredients(onHand, toBuy), remaining);
    if (!best) break;
    remaining.delete(best.id);
    const fresh = [...best.resolution.missing];
    toBuy.push(...fresh);
    picks.push({ dishId: best.id, quality: best.resolution.quality, newToBuy: fresh });
  }
  return { picks, toBuy };
}
