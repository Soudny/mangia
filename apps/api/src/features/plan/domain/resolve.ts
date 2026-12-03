import type { Ref, Tier } from '@mangia/contracts/cookbook';
import type { ResolveProblem } from '@mangia/contracts/plan';
import type { CookbookGraph, GraphDish, GraphLine, GraphVersion } from '../../../shared/cookbook-graph/graph.js';

/** What the cook already has besides staples: ingredients, and components already made. */
export type OnHand = {
  ingredientIds: ReadonlySet<number>;
  componentIds: ReadonlySet<number>;
};

export const NOTHING_ON_HAND: OnHand = { ingredientIds: new Set(), componentIds: new Set() };

export type ResolvedChoice = {
  slotName: string;
  ref: Ref;
  tier: Tier;
  via: string | null;
};

export type Resolution = {
  missing: Set<number>;
  quality: Tier;
  choices: ResolvedChoice[];
  problem: ResolveProblem | null;
};

export type SlotLine = Extract<GraphLine, { kind: 'slot' }>;
type ResolvedRef = { resolution: Resolution; via: string | null };
export type PickedOption = ResolvedRef & { ref: Ref; tier: Tier };

export const TIER_RANK: Record<Tier, number> = { best: 0, good: 1, fallback: 2, no: 3 };

export const worseTier = (a: Tier, b: Tier): Tier => (TIER_RANK[a] >= TIER_RANK[b] ? a : b);

export const isCookable = (resolution: Resolution): boolean => resolution.problem === null && resolution.missing.size === 0;

const emptyResolution = (): Resolution => ({ missing: new Set(), quality: 'best', choices: [], problem: null });

export function mainVersionOf(graph: CookbookGraph, dish: GraphDish | undefined): GraphVersion | undefined {
  const versionId = dish?.mainVersionId ?? null;
  return versionId === null ? undefined : graph.versions.get(versionId);
}

function absorb(target: Resolution, source: Resolution, via: string | null): void {
  for (const id of source.missing) target.missing.add(id);
  target.quality = worseTier(target.quality, source.quality);
  target.choices.push(...source.choices.map((choice) => ({ ...choice, via: choice.via ?? via })));
  target.problem ??= source.problem;
}

const usableOptions = (line: SlotLine) =>
  line.options
    .map((option, index) => ({ ...option, index }))
    .filter((option) => option.tier !== 'no')
    .sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier] || a.index - b.index);

class Resolver {
  private readonly memo = new Map<number, Resolution>();

  constructor(
    private readonly graph: CookbookGraph,
    private readonly onHand: OnHand,
  ) {}

  resolveDish(dishId: number, stack: readonly number[] = []): Resolution {
    const cached = this.memo.get(dishId);
    if (cached) return cached;
    const dish = this.graph.dishes.get(dishId);
    const dishName = dish?.name ?? `#${dishId}`;
    if (stack.includes(dishId)) return { ...emptyResolution(), problem: { code: 'loop', dishName } };

    const version = mainVersionOf(this.graph, dish);
    if (!version) {
      const result: Resolution = { ...emptyResolution(), problem: { code: 'noMainVersion', dishName } };
      this.memo.set(dishId, result);
      return result;
    }

    const result = this.resolveLines(version.lines, dishName, [...stack, dishId]);
    if (result.problem?.code !== 'loop') this.memo.set(dishId, result);
    return result;
  }

  private resolveLines(lines: readonly GraphLine[], dishName: string, stack: readonly number[]): Resolution {
    const result = emptyResolution();
    for (const line of lines) {
      if (line.kind === 'item') {
        const { resolution, via } = this.resolveRef(line.ref, stack);
        absorb(result, resolution, via);
      } else {
        this.resolveSlot(result, line, dishName, stack);
      }
    }
    return result;
  }

  private resolveSlot(result: Resolution, line: SlotLine, dishName: string, stack: readonly number[]): void {
    const picked = this.pickOption(line, stack);
    if (!picked) {
      result.problem ??= { code: 'noUsableOption', dishName, slotName: line.slotName };
      return;
    }
    absorb(result, picked.resolution, picked.via);
    result.quality = worseTier(result.quality, picked.tier);
    result.choices.push({ slotName: line.slotName, ref: picked.ref, tier: picked.tier, via: null });
  }

  private resolveRef(ref: Ref, stack: readonly number[]): ResolvedRef {
    if (ref.type === 'ingredient') {
      const isPresent = this.graph.ingredients.get(ref.id)?.isStaple === true || this.onHand.ingredientIds.has(ref.id);
      return { resolution: { ...emptyResolution(), missing: isPresent ? new Set() : new Set([ref.id]) }, via: null };
    }
    if (this.onHand.componentIds.has(ref.id)) return { resolution: emptyResolution(), via: null };
    return { resolution: this.resolveDish(ref.id, stack), via: this.graph.dishes.get(ref.id)?.name ?? null };
  }

  pick(line: SlotLine): PickedOption | null {
    return this.pickOption(line, []);
  }

  private pickOption(line: SlotLine, stack: readonly number[]): PickedOption | null {
    let best: PickedOption | null = null;
    for (const option of usableOptions(line)) {
      const picked: PickedOption = { ref: option.ref, tier: option.tier, ...this.resolveRef(option.ref, stack) };
      if (picked.resolution.problem) continue;
      if (picked.resolution.missing.size === 0) return picked;
      if (!best || picked.resolution.missing.size < best.resolution.missing.size) best = picked;
    }
    return best;
  }
}

export function createResolver(graph: CookbookGraph, onHand: OnHand) {
  const resolver = new Resolver(graph, onHand);
  return {
    resolveDish: (dishId: number): Resolution => resolver.resolveDish(dishId),
    /** The option a choice uses: the best tier that needs nothing bought, else the one needing fewest purchases. */
    pickOption: (line: SlotLine): PickedOption | null => resolver.pick(line),
  };
}
