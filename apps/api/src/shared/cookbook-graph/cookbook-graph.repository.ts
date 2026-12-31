import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { methodWaitMinutes } from '@mangia/contracts/dishes';
import { DB, type Db } from '../db/db.module.js';
import { dishes, ingredients, slotOptions, variantLines, variants } from '../db/schema.js';
import { ingredientNameSql } from '../ingredient-names/ingredient-name-sql.js';
import { linkedProductsOf } from '../ingredient-products/linked-products.js';
import { type CookbookGraph, emptyGraph, type GraphSlotOption, toRef } from './graph.js';

/** An ingredient with the store products it is bought as (none when it is not linked). */
const withProducts = <T extends { id: number }>(ingredient: T, products: ReadonlyMap<number, { ean: string; label: string }[]>) => ({
  ...ingredient,
  products: products.get(ingredient.id) ?? [],
});

@Injectable()
export class CookbookGraphRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** The cook's cookbook, with ingredients named in the request's language. */
  async load(userId: string): Promise<CookbookGraph> {
    const [ingredientRows, products, dishRows, versionRows, lineRows, optionRows] = await Promise.all([
      this.ingredients(userId),
      linkedProductsOf(this.db, userId),
      this.db
        .select({
          id: dishes.id,
          name: dishes.name,
          kind: dishes.kind,
          course: dishes.course,
          canFreeze: dishes.canFreeze,
          mainVersionId: dishes.championVariantId,
        })
        .from(dishes)
        .where(eq(dishes.userId, userId)),
      this.versions(userId),
      this.db
        .select({
          id: variantLines.id,
          variantId: variantLines.variantId,
          kind: variantLines.kind,
          ingredientId: variantLines.ingredientId,
          componentDishId: variantLines.componentDishId,
          slotName: variantLines.slotName,
          quantity: variantLines.quantity,
          unit: variantLines.unit,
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

    const graph = emptyGraph();
    for (const i of ingredientRows) graph.ingredients.set(i.id, withProducts(i, products));
    for (const d of dishRows) graph.dishes.set(d.id, { ...d, versionIds: [] });
    for (const v of versionRows) {
      graph.versions.set(v.id, { ...v, lines: [] });
      graph.dishes.get(v.dishId)?.versionIds.push(v.id);
    }
    const optionsByLine = new Map<number, GraphSlotOption[]>();
    for (const o of optionRows) {
      const list = optionsByLine.get(o.lineId) ?? [];
      list.push({ ref: toRef(o), tier: o.tier });
      optionsByLine.set(o.lineId, list);
    }
    for (const l of lineRows) {
      const version = graph.versions.get(l.variantId);
      if (!version) continue;
      const amount = { quantity: l.quantity, unit: l.unit };
      version.lines.push(
        l.kind === 'item'
          ? { kind: 'item', ref: toRef(l), ...amount }
          : { kind: 'slot', slotName: l.slotName ?? '', options: optionsByLine.get(l.id) ?? [], ...amount },
      );
    }
    return graph;
  }

  /** The cook's ingredients, named in the request's language. */
  private ingredients(userId: string) {
    return this.db
      .select({
        id: ingredients.id,
        name: ingredientNameSql(),
        nameHr: ingredients.nameHr,
        nameEn: ingredients.nameEn,
        isStaple: ingredients.isStaple,
        category: ingredients.category,
      })
      .from(ingredients)
      .where(eq(ingredients.userId, userId));
  }

  /** The cook's versions, with their methods and how long each one waits. */
  private async versions(userId: string) {
    const rows = await this.db
      .select({
        id: variants.id,
        dishId: variants.dishId,
        name: variants.name,
        servings: variants.servings,
        instructions: variants.instructions,
        makeAheadMinutes: variants.makeAheadMinutes,
      })
      .from(variants)
      .innerJoin(dishes, eq(dishes.id, variants.dishId))
      .where(eq(dishes.userId, userId))
      .orderBy(asc(variants.id));
    return rows.map((version) => ({ ...version, waitMinutes: methodWaitMinutes(version.instructions) }));
  }
}
