import { Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import type { PlannedDishInput, UpdateCookingPlanCommand } from '@mangia/contracts/plan';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { cookingPlanAtHome, cookingPlanDishes, cookingPlans, cookingPlanTasksDone, dishes, variants } from '../../shared/db/schema.js';
import { NotFoundError, ValidationError } from '../../shared/errors/app-error.js';

export type NewCookingPlan = { userId: string; name: string; chains: readonly string[] };
export type CookingPlanRow = { id: number; name: string; chains: string[]; createdAt: Date; archivedAt: Date | null };

export type PlanDishRow = { planId: number; dishId: number; name: string; portions: number; versionId: number | null };

const planColumns = {
  id: cookingPlans.id,
  name: cookingPlans.name,
  chains: cookingPlans.chains,
  createdAt: cookingPlans.createdAt,
  archivedAt: cookingPlans.archivedAt,
};

@Injectable()
export class CookingPlansRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async owned(userId: string, id: number): Promise<CookingPlanRow> {
    const [row] = await this.db
      .select(planColumns)
      .from(cookingPlans)
      .where(and(eq(cookingPlans.id, id), eq(cookingPlans.userId, userId)));
    if (!row) throw new NotFoundError('Cooking plan');
    return row;
  }

  list(userId: string): Promise<CookingPlanRow[]> {
    return this.db
      .select(planColumns)
      .from(cookingPlans)
      .where(eq(cookingPlans.userId, userId))
      .orderBy(desc(cookingPlans.createdAt), desc(cookingPlans.id));
  }

  /** The cook's dishes among `dishIds`, by id; throws when one is not theirs. */
  async ownedDishNames(userId: string, dishIds: readonly number[]): Promise<Map<number, string>> {
    const rows = await this.db
      .select({ id: dishes.id, name: dishes.name })
      .from(dishes)
      .where(and(eq(dishes.userId, userId), inArray(dishes.id, [...dishIds])));
    if (rows.length !== new Set(dishIds).size) throw new ValidationError('unknown_reference', 'Unknown dish');
    return new Map(rows.map((row) => [row.id, row.name]));
  }

  /** Refuses a picked version that is not one of its own dish's. */
  async checkVersions(planned: readonly PlannedDishInput[]): Promise<void> {
    const picked = planned.flatMap(({ dishId, versionId }) => (versionId === null ? [] : [{ dishId, versionId }]));
    if (picked.length === 0) return;
    const rows = await this.db
      .select({ id: variants.id, dishId: variants.dishId })
      .from(variants)
      .where(
        inArray(
          variants.id,
          picked.map((dish) => dish.versionId),
        ),
      );
    const dishOf = new Map(rows.map((row) => [row.id, row.dishId]));
    if (picked.some((dish) => dishOf.get(dish.versionId) !== dish.dishId))
      throw new ValidationError('unknown_reference', 'Unknown version');
  }

  async insert(executor: DbExecutor, plan: NewCookingPlan): Promise<number> {
    const [row] = await executor
      .insert(cookingPlans)
      .values({ ...plan, chains: [...plan.chains] })
      .returning({ id: cookingPlans.id });
    if (!row) throw new Error('Inserting a cooking plan returned no row');
    return row.id;
  }

  async insertDishes(executor: DbExecutor, planId: number, planned: readonly PlannedDishInput[]): Promise<void> {
    await executor
      .insert(cookingPlanDishes)
      .values(planned.map(({ dishId, portions, versionId }, position) => ({ planId, dishId, portions, position, variantId: versionId })));
  }

  dishes(planIds: readonly number[]): Promise<PlanDishRow[]> {
    if (planIds.length === 0) return Promise.resolve([]);
    return this.db
      .select({
        planId: cookingPlanDishes.planId,
        dishId: cookingPlanDishes.dishId,
        name: dishes.name,
        portions: cookingPlanDishes.portions,
        versionId: cookingPlanDishes.variantId,
      })
      .from(cookingPlanDishes)
      .innerJoin(dishes, eq(dishes.id, cookingPlanDishes.dishId))
      .where(inArray(cookingPlanDishes.planId, [...planIds]))
      .orderBy(asc(cookingPlanDishes.planId), asc(cookingPlanDishes.position));
  }

  async atHome(planId: number): Promise<Map<number, boolean>> {
    const byPlan = await this.atHomeOf([planId]);
    return byPlan.get(planId) ?? new Map<number, boolean>();
  }

  /** For each plan, where the cook said they do or do not have an item at home. */
  async atHomeOf(planIds: readonly number[]): Promise<Map<number, Map<number, boolean>>> {
    const byPlan = new Map<number, Map<number, boolean>>();
    if (planIds.length === 0) return byPlan;
    const rows = await this.db
      .select({ planId: cookingPlanAtHome.planId, ingredientId: cookingPlanAtHome.ingredientId, hasAtHome: cookingPlanAtHome.hasAtHome })
      .from(cookingPlanAtHome)
      .where(inArray(cookingPlanAtHome.planId, [...planIds]));
    for (const row of rows)
      byPlan.set(row.planId, (byPlan.get(row.planId) ?? new Map<number, boolean>()).set(row.ingredientId, row.hasAtHome));
    return byPlan;
  }

  async setAtHome(planId: number, ingredientId: number, hasAtHome: boolean): Promise<void> {
    await this.db
      .insert(cookingPlanAtHome)
      .values({ planId, ingredientId, hasAtHome })
      .onConflictDoUpdate({ target: [cookingPlanAtHome.planId, cookingPlanAtHome.ingredientId], set: { hasAtHome } });
  }

  async doneTaskKeys(planId: number): Promise<Set<string>> {
    const byPlan = await this.doneTaskKeysOf([planId]);
    return byPlan.get(planId) ?? new Set<string>();
  }

  /** For each plan, the timeline tasks the cook ticked off. */
  async doneTaskKeysOf(planIds: readonly number[]): Promise<Map<number, Set<string>>> {
    const byPlan = new Map<number, Set<string>>();
    if (planIds.length === 0) return byPlan;
    const rows = await this.db
      .select({ planId: cookingPlanTasksDone.planId, taskKey: cookingPlanTasksDone.taskKey })
      .from(cookingPlanTasksDone)
      .where(inArray(cookingPlanTasksDone.planId, [...planIds]));
    for (const row of rows) byPlan.set(row.planId, (byPlan.get(row.planId) ?? new Set<string>()).add(row.taskKey));
    return byPlan;
  }

  async setTaskDone(planId: number, taskKey: string, isDone: boolean): Promise<void> {
    if (isDone) {
      await this.db.insert(cookingPlanTasksDone).values({ planId, taskKey }).onConflictDoNothing();
      return;
    }
    await this.db
      .delete(cookingPlanTasksDone)
      .where(and(eq(cookingPlanTasksDone.planId, planId), eq(cookingPlanTasksDone.taskKey, taskKey)));
  }

  async update(id: number, { isArchived, ...changes }: UpdateCookingPlanCommand): Promise<void> {
    const archive = isArchived === undefined ? {} : { archivedAt: isArchived ? new Date() : null };
    await this.db
      .update(cookingPlans)
      .set({ ...changes, ...archive })
      .where(eq(cookingPlans.id, id));
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(cookingPlans).where(eq(cookingPlans.id, id));
  }
}
