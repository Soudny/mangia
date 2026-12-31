import type { Course, Ref, Tier } from '@mangia/contracts/cookbook';
import { methodWaitMinutes } from '@mangia/contracts/dishes';
import type { IngredientCategory } from '@mangia/contracts/ingredients';
import { emptyGraph, type CookbookGraph, type GraphLine } from '../graph.js';

export const ing = (id: number): Ref => ({ type: 'ingredient', id });
export const comp = (id: number): Ref => ({ type: 'component', id });
export const item = (ref: Ref, quantity: number | null = null, unit: string | null = null): GraphLine => ({
  kind: 'item',
  ref,
  quantity,
  unit,
});
export const slot = (slotName: string, ...options: [Ref, Tier][]): GraphLine => ({
  kind: 'slot',
  slotName,
  options: options.map(([ref, tier]) => ({ ref, tier })),
});

type IngredientOptions = {
  staple?: boolean;
  category?: IngredientCategory;
  ean?: string;
  products?: { ean: string; label: string }[];
};

type DishOptions = {
  kind?: 'dish' | 'component';
  noMain?: boolean;
  servings?: number;
  course?: Course;
  waitMinutes?: number;
  makeAheadMinutes?: number;
  instructions?: string;
  canFreeze?: boolean;
};

export class GraphBuilder {
  readonly graph: CookbookGraph = emptyGraph();
  private nextVersionId = 1000;

  /** An ingredient; `ean` links it to one product, `products` to several, the preferred one first. */
  ingredient(id: number, name: string, opts: IngredientOptions = {}): this {
    const products = opts.products ?? (opts.ean ? [{ ean: opts.ean, label: opts.ean }] : []);
    this.graph.ingredients.set(id, { id, name, isStaple: opts.staple ?? false, category: opts.category ?? null, products });
    return this;
  }

  dish(id: number, name: string, lines: GraphLine[], opts: DishOptions = {}): this {
    const versionId = this.nextVersionId++;
    this.graph.versions.set(versionId, {
      id: versionId,
      dishId: id,
      servings: opts.servings ?? null,
      instructions: opts.instructions ?? '',
      waitMinutes: opts.waitMinutes ?? methodWaitMinutes(opts.instructions ?? ''),
      makeAheadMinutes: opts.makeAheadMinutes ?? null,
      lines,
    });
    this.graph.dishes.set(id, {
      id,
      name,
      kind: opts.kind ?? 'dish',
      course: opts.course ?? null,
      canFreeze: opts.canFreeze ?? false,
      mainVersionId: opts.noMain ? null : versionId,
      versionIds: [versionId],
    });
    return this;
  }

  component(id: number, name: string, lines: GraphLine[], opts: Omit<DishOptions, 'kind'> = {}): this {
    return this.dish(id, name, lines, { ...opts, kind: 'component' });
  }

  version(dishId: number, lines: GraphLine[]): number {
    const versionId = this.nextVersionId++;
    this.graph.versions.set(versionId, { id: versionId, dishId, lines });
    this.graph.dishes.get(dishId)!.versionIds.push(versionId);
    return versionId;
  }

  mainVersionOf(dishId: number): number {
    return this.graph.dishes.get(dishId)!.mainVersionId!;
  }
}
