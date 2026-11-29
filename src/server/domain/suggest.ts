import type { Tier } from '../../shared/cookbook.js';
import type { CookbookGraph } from './graph.js';
import { createResolver, isCookable, reachableIngredients, TIER_RANK, type Pantry, type Resolution } from './resolve.js';

export interface RankedDish {
  id: number;
  name: string;
  resolution: Resolution;
}

/** Cookable first, then fewest missing, then best quality, then name. Unresolvable dishes go last. */
export function rankDishes(dishes: readonly RankedDish[]): RankedDish[] {
  return [...dishes].sort((a, b) => {
    const pa = a.resolution.problem ? 1 : 0;
    const pb = b.resolution.problem ? 1 : 0;
    return (
      pa - pb ||
      Number(isCookable(b.resolution)) - Number(isCookable(a.resolution)) ||
      a.resolution.missing.size - b.resolution.missing.size ||
      TIER_RANK[a.resolution.quality] - TIER_RANK[b.resolution.quality] ||
      a.name.localeCompare(b.name)
    );
  });
}

/** Resolves and ranks the given dishes against the pantry. */
export function suggestDishes(graph: CookbookGraph, pantry: Pantry, dishIds: readonly number[]): RankedDish[] {
  const { resolveDish } = createResolver(graph, pantry);
  return rankDishes(
    dishIds.filter((id) => graph.dishes.has(id)).map((id) => ({ id, name: graph.dishes.get(id)!.name, resolution: resolveDish(id) })),
  );
}

export interface Hint {
  ingredientId: number;
  unlocks: number[];
}

/**
 * "Buy X to unlock A, B": ingredients that on their own make one or more
 * not-yet-cookable dishes cookable. Most unlocks first, then ingredient name.
 */
export function unlockHints(graph: CookbookGraph, pantry: Pantry, dishIds: readonly number[], limit = 10): Hint[] {
  const { resolveDish } = createResolver(graph, pantry);
  const blocked = dishIds.filter((id) => {
    const r = resolveDish(id);
    return r.problem === null && r.missing.size > 0;
  });

  // Only ingredients that some blocked dish could use are worth trying.
  const candidates = new Map<number, number[]>();
  for (const dishId of blocked) {
    for (const ingredientId of reachableIngredients(graph, dishId)) {
      if (pantry.ingredientIds.has(ingredientId) || graph.ingredients.get(ingredientId)?.isStaple) continue;
      const list = candidates.get(ingredientId) ?? [];
      list.push(dishId);
      candidates.set(ingredientId, list);
    }
  }

  const hints: Hint[] = [];
  for (const [ingredientId, dishes] of candidates) {
    const withIt = createResolver(graph, { ...pantry, ingredientIds: new Set([...pantry.ingredientIds, ingredientId]) });
    const unlocks = dishes.filter((id) => isCookable(withIt.resolveDish(id)));
    if (unlocks.length) hints.push({ ingredientId, unlocks });
  }
  const name = (id: number) => graph.ingredients.get(id)?.name ?? '';
  return hints.sort((a, b) => b.unlocks.length - a.unlocks.length || name(a.ingredientId).localeCompare(name(b.ingredientId))).slice(0, limit);
}

export interface MenuPick {
  dishId: number;
  quality: Tier;
  newToBuy: number[];
}

/**
 * Suggests a menu of `n` dishes greedily: each step adds the dish that brings
 * the fewest new ingredients to buy (things already on the list count as
 * bought), with better quality winning ties, then name.
 */
export function suggestMenu(
  graph: CookbookGraph,
  pantry: Pantry,
  dishIds: readonly number[],
  n: number,
): { picks: MenuPick[]; toBuy: number[] } {
  const toBuy: number[] = [];
  const picks: MenuPick[] = [];
  const remaining = new Set(dishIds.filter((id) => graph.dishes.has(id)));

  while (picks.length < n && remaining.size > 0) {
    const { resolveDish } = createResolver(graph, { ...pantry, ingredientIds: new Set([...pantry.ingredientIds, ...toBuy]) });
    let best: { id: number; r: Resolution } | null = null;
    for (const id of remaining) {
      const r = resolveDish(id);
      if (r.problem) continue;
      if (
        !best ||
        r.missing.size < best.r.missing.size ||
        (r.missing.size === best.r.missing.size &&
          (TIER_RANK[r.quality] < TIER_RANK[best.r.quality] ||
            (r.quality === best.r.quality && graph.dishes.get(id)!.name.localeCompare(graph.dishes.get(best.id)!.name) < 0)))
      ) {
        best = { id, r };
      }
    }
    if (!best) break;
    remaining.delete(best.id);
    const fresh = [...best.r.missing];
    toBuy.push(...fresh);
    picks.push({ dishId: best.id, quality: best.r.quality, newToBuy: fresh });
  }
  return { picks, toBuy };
}
