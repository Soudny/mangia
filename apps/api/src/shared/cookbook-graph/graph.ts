import type { Course, DishKind, Ref, Tier } from '@mangia/contracts/cookbook';

export type GraphIngredient = {
  id: number;
  /** Its name in the request's language, or in the other one while it is not translated. */
  name: string;
  /** Its Croatian and English names: at least one is known. */
  nameHr?: string | null;
  nameEn?: string | null;
  isStaple: boolean;
  /** The store products it is bought as: the preferred one first, then alternatives. */
  products: { ean: string; label: string }[];
};

export type GraphSlotOption = { ref: Ref; tier: Tier };

/** How much of something a line calls for. Missing or null quantity: the recipe does not say. */
export type GraphAmount = { quantity?: number | null; unit?: string | null };

export type GraphLine =
  ({ kind: 'item'; ref: Ref } & GraphAmount) | ({ kind: 'slot'; slotName: string; options: GraphSlotOption[] } & GraphAmount);

export type GraphVersion = {
  id: number;
  dishId: number;
  name?: string;
  servings?: number | null;
  /** Its method as written, waits (`[wait 12h]`) included. */
  instructions?: string;
  /** How long its method waits in all (see `methodWaitMinutes`). */
  waitMinutes?: number;
  makeAheadMinutes?: number | null;
  lines: GraphLine[];
};

export type GraphDish = {
  id: number;
  name: string;
  kind: DishKind;
  course?: Course | null;
  mainVersionId: number | null;
  versionIds: number[];
};

export type CookbookGraph = {
  ingredients: Map<number, GraphIngredient>;
  dishes: Map<number, GraphDish>;
  versions: Map<number, GraphVersion>;
};

export function emptyGraph(): CookbookGraph {
  return { ingredients: new Map(), dishes: new Map(), versions: new Map() };
}

export function lineRefs(lines: readonly GraphLine[]): Ref[] {
  return lines.flatMap((line) => (line.kind === 'item' ? [line.ref] : line.options.map((option) => option.ref)));
}

export function componentIds(lines: readonly GraphLine[]): number[] {
  return [
    ...new Set(
      lineRefs(lines)
        .filter((ref) => ref.type === 'component')
        .map((ref) => ref.id),
    ),
  ];
}

export function toRef(row: { ingredientId: number | null; componentDishId: number | null }): Ref {
  if (row.ingredientId !== null) return { type: 'ingredient', id: row.ingredientId };
  if (row.componentDishId === null) throw new Error('A recipe line must point at an ingredient or a component');
  return { type: 'component', id: row.componentDishId };
}

/**
 * The cookbook as a cooking plan sees it: each dish in `chosen` cooked as the version picked for it (the dish's own,
 * else ignored) instead of its main one, so everything worked out from main versions uses the picked ones.
 */
export function withChosenVersions(graph: CookbookGraph, chosen: ReadonlyMap<number, number>): CookbookGraph {
  if (chosen.size === 0) return graph;
  const dishes = new Map(graph.dishes);
  for (const [dishId, versionId] of chosen) {
    const dish = dishes.get(dishId);
    if (dish?.versionIds.includes(versionId)) dishes.set(dishId, { ...dish, mainVersionId: versionId });
  }
  return { ...graph, dishes };
}
