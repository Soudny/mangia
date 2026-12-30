import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import { DB, type Db } from '../../shared/db/db.module.js';
import { cookingPlanFrozen } from '../../shared/db/schema.js';

/** Which components the cook has premade in the freezer, for each cooking plan. */
@Injectable()
export class PlanFrozenRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async of(planId: number): Promise<Set<number>> {
    const byPlan = await this.ofPlans([planId]);
    return byPlan.get(planId) ?? new Set<number>();
  }

  async ofPlans(planIds: readonly number[]): Promise<Map<number, Set<number>>> {
    const byPlan = new Map<number, Set<number>>();
    if (planIds.length === 0) return byPlan;
    const rows = await this.db
      .select()
      .from(cookingPlanFrozen)
      .where(inArray(cookingPlanFrozen.planId, [...planIds]));
    for (const row of rows) byPlan.set(row.planId, (byPlan.get(row.planId) ?? new Set<number>()).add(row.componentId));
    return byPlan;
  }

  async set(planId: number, componentId: number, isFrozen: boolean): Promise<void> {
    if (isFrozen) {
      await this.db.insert(cookingPlanFrozen).values({ planId, componentId }).onConflictDoNothing();
      return;
    }
    await this.db
      .delete(cookingPlanFrozen)
      .where(and(eq(cookingPlanFrozen.planId, planId), eq(cookingPlanFrozen.componentId, componentId)));
  }
}
