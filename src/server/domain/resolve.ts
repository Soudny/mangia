import type { Ref, Tier } from '../../shared/cookbook.js';
import type { ResolveProblem } from '../../shared/plan.js';
import type { CookbookGraph, GraphLine } from './graph.js';

export interface Pantry {
  ingredientIds: ReadonlySet<number>;
  componentIds: ReadonlySet<number>;
}

export interface ResolvedChoice {
  slotName: string;
  ref: Ref;
  tier: Tier;
  via: string | null;
}

export interface Resolution {
  /** Ingredient ids that need buying. */
  missing: Set<number>;
  /** The worst tier used (best when no choices were involved). */
  quality: Tier;
  choices: ResolvedChoice[];
  problem: ResolveProblem | null;
}

export const TIER_RANK: Record<Tier, number> = { best: 0, good: 1, fallback: 2, no: 3 };
export const worseTier = (a: Tier, b: Tier): Tier => (TIER_RANK[a] >= TIER_RANK[b] ? a : b);

export const isCookable = (r: Resolution) => r.problem === null && r.missing.size === 0;

const empty = (): Resolution => ({ missing: new Set(), quality: 'best', choices: [], problem: null });

/**
 * Resolves dishes against what's at home, through each dish's main version.
 *
 * - An item needs its ingredient; staples always count as present.
 * - A component is present if it's in the pantry; otherwise its own main
 *   version is resolved recursively, guarding against loops.
 * - A choice tries its options from best tier to worst (skipping `no`) and uses
 *   the first option that needs nothing bought. If every option needs
 *   something, it uses the one needing the fewest purchases; on a tie the
 *   better tier wins.
 *
 * Pure: no database or framework imports.
 */
export function createResolver(graph: CookbookGraph, pantry: Pantry) {
  const memo = new Map<number, Resolution>();

  function resolveDish(dishId: number, stack: readonly number[] = []): Resolution {
    const cached = memo.get(dishId);
    if (cached) return cached;
    const dish = graph.dishes.get(dishId);
    const dishName = dish?.name ?? `#${dishId}`;
    if (stack.includes(dishId)) return { ...empty(), problem: { code: 'loop', dishName } };

    const version = dish?.mainVersionId != null ? graph.versions.get(dish.mainVersionId) : undefined;
    if (!dish || !version) {
      const result = { ...empty(), problem: { code: 'noMainVersion' as const, dishName } };
      memo.set(dishId, result);
      return result;
    }

    const result = empty();
    const inner = [...stack, dishId];
    const merge = (r: Resolution, via: string | null) => {
      for (const id of r.missing) result.missing.add(id);
      result.quality = worseTier(result.quality, r.quality);
      result.choices.push(...r.choices.map((c) => ({ ...c, via: c.via ?? via })));
      result.problem ??= r.problem;
    };

    for (const line of version.lines) {
      if (line.kind === 'item') {
        const r = resolveRef(line.ref, inner);
        merge(r.resolution, r.via);
        continue;
      }
      const picked = pickOption(line, inner);
      if (!picked) {
        result.problem ??= { code: 'noUsableOption', dishName, slotName: line.slotName };
        continue;
      }
      merge(picked.resolution, picked.via);
      result.quality = worseTier(result.quality, picked.tier);
      result.choices.push({ slotName: line.slotName, ref: picked.ref, tier: picked.tier, via: null });
    }

    // Loop results depend on the path taken, so only cache path-independent results.
    if (result.problem?.code !== 'loop') memo.set(dishId, result);
    return result;
  }

  function resolveRef(ref: Ref, stack: readonly number[]): { resolution: Resolution; via: string | null } {
    if (ref.type === 'ingredient') {
      const ingredient = graph.ingredients.get(ref.id);
      const present = ingredient?.isStaple || pantry.ingredientIds.has(ref.id);
      return { resolution: { ...empty(), missing: present ? new Set() : new Set([ref.id]) }, via: null };
    }
    if (pantry.componentIds.has(ref.id)) return { resolution: empty(), via: null };
    return { resolution: resolveDish(ref.id, stack), via: graph.dishes.get(ref.id)?.name ?? null };
  }

  function pickOption(line: Extract<GraphLine, { kind: 'slot' }>, stack: readonly number[]) {
    const usable = line.options
      .map((o, i) => ({ ...o, i }))
      .filter((o) => o.tier !== 'no')
      .sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier] || a.i - b.i);
    let best: { ref: Ref; tier: Tier; resolution: Resolution; via: string | null } | null = null;
    for (const option of usable) {
      const { resolution, via } = resolveRef(option.ref, stack);
      if (resolution.problem) continue;
      if (resolution.missing.size === 0) return { ref: option.ref, tier: option.tier, resolution, via };
      // Options are in tier order, so a strict "<" keeps the better tier on ties.
      if (!best || resolution.missing.size < best.resolution.missing.size) best = { ref: option.ref, tier: option.tier, resolution, via };
    }
    return best;
  }

  return { resolveDish };
}

/** Every ingredient a dish could need through its main version (all usable options, components recursively). */
export function reachableIngredients(graph: CookbookGraph, dishId: number): Set<number> {
  const found = new Set<number>();
  const seen = new Set<number>();
  const visit = (id: number) => {
    if (seen.has(id)) return;
    seen.add(id);
    const dish = graph.dishes.get(id);
    const version = dish?.mainVersionId != null ? graph.versions.get(dish.mainVersionId) : undefined;
    if (!version) return;
    const refs = version.lines.flatMap((l) => (l.kind === 'item' ? [l.ref] : l.options.filter((o) => o.tier !== 'no').map((o) => o.ref)));
    for (const ref of refs) {
      if (ref.type === 'ingredient') found.add(ref.id);
      else visit(ref.id);
    }
  };
  visit(dishId);
  return found;
}
