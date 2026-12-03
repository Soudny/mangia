import type { Course, Ref, Tier } from '@mangia/contracts/cookbook';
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

export class GraphBuilder {
  readonly graph: CookbookGraph = emptyGraph();
  private nextVersionId = 1000;

  ingredient(id: number, name: string, opts: { staple?: boolean; ean?: string } = {}): this {
    this.graph.ingredients.set(id, { id, name, isStaple: opts.staple ?? false, productEan: opts.ean ?? null });
    return this;
  }

  dish(
    id: number,
    name: string,
    lines: GraphLine[],
    opts: { kind?: 'dish' | 'component'; noMain?: boolean; servings?: number; course?: Course } = {},
  ): this {
    const versionId = this.nextVersionId++;
    this.graph.versions.set(versionId, { id: versionId, dishId: id, servings: opts.servings ?? null, lines });
    this.graph.dishes.set(id, {
      id,
      name,
      kind: opts.kind ?? 'dish',
      course: opts.course ?? null,
      mainVersionId: opts.noMain ? null : versionId,
      versionIds: [versionId],
    });
    return this;
  }

  component(id: number, name: string, lines: GraphLine[]): this {
    return this.dish(id, name, lines, { kind: 'component' });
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
