import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, count, eq, isNotNull, sql } from 'drizzle-orm';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { dishes, ingredients, slotOptions, variantLines, variants } from '../../../../shared/db/schema.js';
import { ingredientNameSql } from '../../../../shared/ingredient-names/ingredient-name-sql.js';
import { linkedProductsOf } from '../../../../shared/ingredient-products/linked-products.js';

export class ListIngredients extends Query<IngredientListItem[]> {
  constructor(readonly userId: string) {
    super();
  }
}

type UsageRow = { id: number | null; uses: number };

const sumUsages = (rows: UsageRow[]) => {
  const usages = new Map<number, number>();
  for (const { id, uses } of rows) if (id !== null) usages.set(id, (usages.get(id) ?? 0) + uses);
  return usages;
};

@QueryHandler(ListIngredients)
export class ListIngredientsHandler implements IQueryHandler<ListIngredients, IngredientListItem[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId }: ListIngredients): Promise<IngredientListItem[]> {
    const [rows, products, lineUsages, optionUsages] = await Promise.all([
      this.ingredients(userId),
      linkedProductsOf(this.db, userId),
      this.lineUsages(userId),
      this.optionUsages(userId),
    ]);
    const usages = sumUsages([...lineUsages, ...optionUsages]);
    return rows.map((row) => ({ ...row, products: products.get(row.id) ?? [], usageCount: usages.get(row.id) ?? 0 }));
  }

  /** The cook's ingredients, named and ordered in the request's language. */
  private ingredients(userId: string) {
    const name = ingredientNameSql();
    return this.db
      .select({
        id: ingredients.id,
        name,
        nameHr: ingredients.nameHr,
        nameEn: ingredients.nameEn,
        isStaple: ingredients.isStaple,
        category: ingredients.category,
      })
      .from(ingredients)
      .where(eq(ingredients.userId, userId))
      .orderBy(asc(sql`lower(${name})`));
  }

  private lineUsages(userId: string): Promise<UsageRow[]> {
    return this.db
      .select({ id: variantLines.ingredientId, uses: count() })
      .from(variantLines)
      .innerJoin(variants, eq(variants.id, variantLines.variantId))
      .innerJoin(dishes, eq(dishes.id, variants.dishId))
      .where(and(eq(dishes.userId, userId), isNotNull(variantLines.ingredientId)))
      .groupBy(variantLines.ingredientId);
  }

  private optionUsages(userId: string): Promise<UsageRow[]> {
    return this.db
      .select({ id: slotOptions.ingredientId, uses: count() })
      .from(slotOptions)
      .innerJoin(variantLines, eq(variantLines.id, slotOptions.lineId))
      .innerJoin(variants, eq(variants.id, variantLines.variantId))
      .innerJoin(dishes, eq(dishes.id, variants.dishId))
      .where(and(eq(dishes.userId, userId), isNotNull(slotOptions.ingredientId)))
      .groupBy(slotOptions.ingredientId);
  }
}
