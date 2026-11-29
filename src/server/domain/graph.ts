/**
 * In-memory view of one user's cookbook used by the planning logic.
 * Pure data: no database or framework imports.
 */
import type { DishKind, Ref, Tier } from '../../shared/cookbook.js';

export interface GraphIngredient {
  id: number;
  name: string;
  isStaple: boolean;
  productEan: string | null;
}

export type GraphLine =
  | { kind: 'item'; ref: Ref }
  | { kind: 'slot'; slotName: string; options: { ref: Ref; tier: Tier }[] };

export interface GraphVersion {
  id: number;
  dishId: number;
  lines: GraphLine[];
}

export interface GraphDish {
  id: number;
  name: string;
  kind: DishKind;
  mainVersionId: number | null;
  versionIds: number[];
}

export interface CookbookGraph {
  ingredients: Map<number, GraphIngredient>;
  dishes: Map<number, GraphDish>;
  versions: Map<number, GraphVersion>;
}

export function emptyGraph(): CookbookGraph {
  return { ingredients: new Map(), dishes: new Map(), versions: new Map() };
}

/** Every ref a list of lines points at (items and all choice options). */
export function lineRefs(lines: readonly GraphLine[]): Ref[] {
  return lines.flatMap((l) => (l.kind === 'item' ? [l.ref] : l.options.map((o) => o.ref)));
}

/** Component dish ids a list of lines uses directly. */
export function componentIds(lines: readonly GraphLine[]): number[] {
  return [...new Set(lineRefs(lines).filter((r) => r.type === 'component').map((r) => r.id))];
}
