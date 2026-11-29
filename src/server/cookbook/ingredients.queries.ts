import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, count, eq, isNotNull, sql } from 'drizzle-orm';
import type { Ingredient } from '../../shared/cookbook.js';
import { DB, type Db } from '../db/db.module.js';
import { dishes, ingredients, slotOptions, variantLines, variants } from '../db/schema.js';

export class ListIngredientsQuery extends Query<Ingredient[]> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(ListIngredientsQuery)
export class ListIngredientsHandler implements IQueryHandler<ListIngredientsQuery, Ingredient[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId }: ListIngredientsQuery): Promise<Ingredient[]> {
    // Usage counts come from grouped queries (not correlated sql subqueries).
    const [rows, lineUses, optionUses] = await Promise.all([
      this.db
        .select()
        .from(ingredients)
        .where(eq(ingredients.userId, userId))
        .orderBy(asc(sql`lower(${ingredients.name})`)),
      this.db
        .select({ id: variantLines.ingredientId, n: count() })
        .from(variantLines)
        .innerJoin(variants, eq(variants.id, variantLines.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(and(eq(dishes.userId, userId), isNotNull(variantLines.ingredientId)))
        .groupBy(variantLines.ingredientId),
      this.db
        .select({ id: slotOptions.ingredientId, n: count() })
        .from(slotOptions)
        .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
        .innerJoin(variants, eq(variants.id, variantLines.variantId))
        .innerJoin(dishes, eq(dishes.id, variants.dishId))
        .where(and(eq(dishes.userId, userId), isNotNull(slotOptions.ingredientId)))
        .groupBy(slotOptions.ingredientId),
    ]);
    const uses = new Map<number, number>();
    for (const u of [...lineUses, ...optionUses]) if (u.id !== null) uses.set(u.id, (uses.get(u.id) ?? 0) + u.n);
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      isStaple: r.isStaple,
      productEan: r.productEan,
      productLabel: r.productLabel,
      usageCount: uses.get(r.id) ?? 0,
    }));
  }
}
