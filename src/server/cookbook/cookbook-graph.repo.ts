import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import type { Ref } from '../../shared/cookbook.js';
import { DB, type Db } from '../db/db.module.js';
import { dishes, ingredients, slotOptions, variantLines, variants } from '../db/schema.js';
import type { CookbookGraph, GraphLine } from '../domain/graph.js';

export function toRef(row: { ingredientId: number | null; componentDishId: number | null }): Ref {
  return row.ingredientId !== null
    ? { type: 'ingredient', id: row.ingredientId }
    : { type: 'component', id: row.componentDishId! };
}

/** Loads a user's whole cookbook into memory. Fine at home-cook scale (hundreds of recipes). */
@Injectable()
export class CookbookGraphRepo {
  constructor(@Inject(DB) private readonly db: Db) {}

  async load(userId: string): Promise<CookbookGraph> {
    const [ingredientRows, dishRows, versionRows, lineRows, optionRows] = await Promise.all([
      this.db
        .select({ id: ingredients.id, name: ingredients.name, isStaple: ingredients.isStaple, productEan: ingredients.productEan })
        .from(ingredients)
        .where(eq(ingredients.userId, userId)),
      this.db
        .select({ id: dishes.id, name: dishes.name, kind: dishes.kind, mainVersionId: dishes.championVariantId })
        .from(dishes)
        .where(eq(dishes.userId, userId)),
      this.db
        .select({ id: variants.id, dishId: variants.dishId })
        .from(variants)
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(eq(dishes.userId, userId))
        .orderBy(asc(variants.id)),
      this.db
        .select({
          id: variantLines.id,
          variantId: variantLines.variantId,
          kind: variantLines.kind,
          ingredientId: variantLines.ingredientId,
          componentDishId: variantLines.componentDishId,
          slotName: variantLines.slotName,
        })
        .from(variantLines)
        .innerJoin(variants, eq(variants.id, variantLines.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(eq(dishes.userId, userId))
        .orderBy(asc(variantLines.variantId), asc(variantLines.position)),
      this.db
        .select({
          lineId: slotOptions.lineId,
          ingredientId: slotOptions.ingredientId,
          componentDishId: slotOptions.componentDishId,
          tier: slotOptions.tier,
        })
        .from(slotOptions)
        .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
        .innerJoin(variants, eq(variants.id, variantLines.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(eq(dishes.userId, userId))
        .orderBy(asc(slotOptions.lineId), asc(slotOptions.position)),
    ]);

    const graph: CookbookGraph = { ingredients: new Map(), dishes: new Map(), versions: new Map() };
    for (const i of ingredientRows) graph.ingredients.set(i.id, i);
    for (const d of dishRows) graph.dishes.set(d.id, { ...d, versionIds: [] });
    for (const v of versionRows) {
      graph.versions.set(v.id, { id: v.id, dishId: v.dishId, lines: [] });
      graph.dishes.get(v.dishId)?.versionIds.push(v.id);
    }
    const optionsByLine = new Map<number, Extract<GraphLine, { kind: 'slot' }>['options']>();
    for (const o of optionRows) {
      const list = optionsByLine.get(o.lineId) ?? [];
      list.push({ ref: toRef(o), tier: o.tier });
      optionsByLine.set(o.lineId, list);
    }
    for (const l of lineRows) {
      const version = graph.versions.get(l.variantId);
      if (!version) continue;
      version.lines.push(
        l.kind === 'item'
          ? { kind: 'item', ref: toRef(l) }
          : { kind: 'slot', slotName: l.slotName ?? '', options: optionsByLine.get(l.id) ?? [] },
      );
    }
    return graph;
  }
}
