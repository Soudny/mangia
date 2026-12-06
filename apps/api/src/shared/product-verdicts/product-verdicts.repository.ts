import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, inArray, isNotNull, isNull, ne, or } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { cookLogProducts, cookLogs, variants } from '../db/schema.js';
import { latestVerdicts, type JudgedRow } from './latest-verdicts.js';

/** How the store products a cook used worked in their dishes, read from their reviews. */
@Injectable()
export class ProductVerdictsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /**
   * The latest word on each product used for each ingredient of these dishes, newest first; leaving out the reviews
   * of one plan when given, to tell what was said before it.
   */
  async forDishes(userId: string, dishIds: readonly number[], exceptPlanId?: number): Promise<JudgedRow[]> {
    if (dishIds.length === 0) return [];
    const rows = await this.db
      .select({
        dishId: variants.dishId,
        ingredientId: cookLogProducts.ingredientId,
        ean: cookLogProducts.ean,
        label: cookLogProducts.label,
        verdict: cookLogProducts.verdict,
        cookedAt: cookLogs.cookedAt,
      })
      .from(cookLogProducts)
      .innerJoin(cookLogs, eq(cookLogs.id, cookLogProducts.cookLogId))
      .innerJoin(variants, eq(variants.id, cookLogs.variantId))
      .where(
        and(
          eq(cookLogs.userId, userId),
          inArray(variants.dishId, [...dishIds]),
          isNotNull(cookLogProducts.verdict),
          exceptPlanId === undefined ? undefined : or(isNull(cookLogs.planId), ne(cookLogs.planId, exceptPlanId)),
        ),
      )
      .orderBy(desc(cookLogs.cookedAt), desc(cookLogs.id));
    return latestVerdicts(rows.flatMap((row) => (row.verdict ? [{ ...row, verdict: row.verdict }] : [])));
  }
}
