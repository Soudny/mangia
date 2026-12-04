import { Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import type { PlannedDishInput, UpdateCookingPlanCommand } from '@mangia/contracts/plan';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { cookingPlanAtHome, cookingPlanDishes, cookingPlans, cookingPlanTasksDone, dishes } from '../../shared/db/schema.js';
import { NotFoundError, ValidationError } from '../../shared/errors/app-error.js';

export type NewCookingPlan = { userId: string; name: string; chains: readonly string[] };
export type CookingPlanRow = { id: number; name: string; chains: string[]; createdAt: Date };

@Injectable()
export class CookingPlansRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async owned(userId: string, id: number): Promise<CookingPlanRow> {
    const [row] = await this.db
      .select({ id: cookingPlans.id, name: cookingPlans.name, chains: cookingPlans.chains, createdAt: cookingPlans.createdAt })
      .from(cookingPlans)
      .where(and(eq(cookingPlans.id, id), eq(cookingPlans.userId, userId)));
    if (!row) throw new NotFoundError('Cooking plan');
    return row;
  }

  list(userId: string): Promise<CookingPlanRow[]> {
    return this.db
      .select({ id: cookingPlans.id, name: cookingPlans.name, chains: cookingPlans.chains, createdAt: cookingPlans.createdAt })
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
      .values(planned.map(({ dishId, portions }, position) => ({ planId, dishId, portions, position })));
  }

  dishes(planIds: readonly number[]): Promise<{ planId: number; dishId: number; name: string; portions: number }[]> {
    if (planIds.length === 0) return Promise.resolve([]);
    return this.db
      .select({
        planId: cookingPlanDishes.planId,
        dishId: cookingPlanDishes.dishId,
        name: dishes.name,
        portions: cookingPlanDishes.portions,
      })
      .from(cookingPlanDishes)
      .innerJoin(dishes, eq(dishes.id, cookingPlanDishes.dishId))
      .where(inArray(cookingPlanDishes.planId, [...planIds]))
      .orderBy(asc(cookingPlanDishes.planId), asc(cookingPlanDishes.position));
  }

  async atHome(planId: number): Promise<Map<number, boolean>> {
    const rows = await this.db
      .select({ ingredientId: cookingPlanAtHome.ingredientId, hasAtHome: cookingPlanAtHome.hasAtHome })
      .from(cookingPlanAtHome)
      .where(eq(cookingPlanAtHome.planId, planId));
    return new Map(rows.map((row) => [row.ingredientId, row.hasAtHome]));
  }

  async setAtHome(planId: number, ingredientId: number, hasAtHome: boolean): Promise<void> {
    await this.db
      .insert(cookingPlanAtHome)
      .values({ planId, ingredientId, hasAtHome })
      .onConflictDoUpdate({ target: [cookingPlanAtHome.planId, cookingPlanAtHome.ingredientId], set: { hasAtHome } });
  }

  async doneTaskKeys(planId: number): Promise<Set<string>> {
    const rows = await this.db
      .select({ taskKey: cookingPlanTasksDone.taskKey })
      .from(cookingPlanTasksDone)
      .where(eq(cookingPlanTasksDone.planId, planId));
    return new Set(rows.map((row) => row.taskKey));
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

  async update(id: number, changes: UpdateCookingPlanCommand): Promise<void> {
    await this.db.update(cookingPlans).set(changes).where(eq(cookingPlans.id, id));
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(cookingPlans).where(eq(cookingPlans.id, id));
  }
}
