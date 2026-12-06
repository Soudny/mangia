import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, inArray } from 'drizzle-orm';
import type { DishReview } from '@mangia/contracts/lab';
import { DB, type Db } from '../../shared/db/db.module.js';
import { cookingPlans, cookLogProducts, cookLogs, ingredients, variants } from '../../shared/db/schema.js';
import { ingredientNameSql } from '../../shared/ingredient-names/ingredient-name-sql.js';

/** The cook's reviews of their dishes: each time they cooked one and said how it went. */
@Injectable()
export class LabRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Every review of a dish, newest first, with the products used in each. */
  async reviewsOf(userId: string, dishId: number): Promise<DishReview[]> {
    const logs = await this.db
      .select({
        id: cookLogs.id,
        cookedAt: cookLogs.cookedAt,
        versionId: variants.id,
        versionName: variants.name,
        rating: cookLogs.rating,
        notes: cookLogs.notes,
        planId: cookingPlans.id,
        planName: cookingPlans.name,
      })
      .from(cookLogs)
      .innerJoin(variants, eq(variants.id, cookLogs.variantId))
      .leftJoin(cookingPlans, eq(cookingPlans.id, cookLogs.planId))
      .where(and(eq(cookLogs.userId, userId), eq(variants.dishId, dishId)))
      .orderBy(desc(cookLogs.cookedAt), desc(cookLogs.id));
    if (logs.length === 0) return [];
    const products = await this.db
      .select({
        cookLogId: cookLogProducts.cookLogId,
        ingredientId: cookLogProducts.ingredientId,
        ingredientName: ingredientNameSql(),
        ean: cookLogProducts.ean,
        label: cookLogProducts.label,
        verdict: cookLogProducts.verdict,
      })
      .from(cookLogProducts)
      .innerJoin(ingredients, eq(ingredients.id, cookLogProducts.ingredientId))
      .where(
        inArray(
          cookLogProducts.cookLogId,
          logs.map((log) => log.id),
        ),
      );
    return logs.map(({ planId, planName, ...log }) => ({
      ...log,
      plan: planId === null || planName === null ? null : { id: planId, name: planName },
      products: products
        .filter((product) => product.cookLogId === log.id)
        .map(({ cookLogId: _, ...product }) => product)
        .sort((a, b) => a.ingredientName.localeCompare(b.ingredientName)),
    }));
  }

  async deleteReview(userId: string, id: number): Promise<boolean> {
    const deleted = await this.db
      .delete(cookLogs)
      .where(and(eq(cookLogs.id, id), eq(cookLogs.userId, userId)))
      .returning({ id: cookLogs.id });
    return deleted.length > 0;
  }
}
