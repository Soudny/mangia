import { Inject, Injectable } from '@nestjs/common';
import { eq, inArray } from 'drizzle-orm';
import type { ProductVerdict, UsedProduct } from '@mangia/contracts/lab';
import { type DbExecutor, DB, type Db } from '../../shared/db/db.module.js';
import { cookLogProducts, cookLogs } from '../../shared/db/schema.js';

/** A plan's review of one of its dishes, as cooked in the version it was planned with. */
export type PlanReviewRow = {
  id: number;
  versionId: number;
  rating: number | null;
  notes: string | null;
  products: { ingredientId: number; ean: string; label: string; verdict: ProductVerdict | null }[];
};

export type NewPlanReview = {
  userId: string;
  planId: number;
  versionId: number;
  cookedAt: string;
  rating: number | null;
  notes: string | null;
  products: readonly UsedProduct[];
};

/** The cook's reviews of the dishes they cooked in a plan: cook logs tied to the plan. */
@Injectable()
export class PlanReviewsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async ofPlan(planId: number): Promise<PlanReviewRow[]> {
    const logs = await this.db
      .select({ id: cookLogs.id, versionId: cookLogs.variantId, rating: cookLogs.rating, notes: cookLogs.notes })
      .from(cookLogs)
      .where(eq(cookLogs.planId, planId));
    if (logs.length === 0) return [];
    const products = await this.db
      .select()
      .from(cookLogProducts)
      .where(
        inArray(
          cookLogProducts.cookLogId,
          logs.map((log) => log.id),
        ),
      );
    return logs.map((log) => ({ ...log, products: products.filter((product) => product.cookLogId === log.id) }));
  }

  /** Writes the plan's review of a version, replacing what it said before. */
  async save(executor: DbExecutor, { products, ...review }: NewPlanReview): Promise<void> {
    const { userId, planId, versionId, cookedAt, rating, notes } = review;
    const [row] = await executor
      .insert(cookLogs)
      .values({ userId, planId, variantId: versionId, cookedAt, rating, notes })
      .onConflictDoUpdate({ target: [cookLogs.planId, cookLogs.variantId], set: { rating, notes, updatedAt: new Date() } })
      .returning({ id: cookLogs.id });
    if (!row) throw new Error('Saving a review returned no row');
    await executor.delete(cookLogProducts).where(eq(cookLogProducts.cookLogId, row.id));
    if (products.length > 0) await executor.insert(cookLogProducts).values(products.map((product) => ({ ...product, cookLogId: row.id })));
  }
}
