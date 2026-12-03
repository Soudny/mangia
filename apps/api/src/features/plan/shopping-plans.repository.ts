import { Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import type { PlannedDishInput, UpdateShoppingPlanCommand } from '@mangia/contracts/plan';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { dishes, shoppingPlanAtHome, shoppingPlanDishes, shoppingPlans } from '../../shared/db/schema.js';
import { NotFoundError, ValidationError } from '../../shared/errors/app-error.js';

export type NewShoppingPlan = { userId: string; name: string; chains: readonly string[] };
export type ShoppingPlanRow = { id: number; name: string; chains: string[]; createdAt: Date };

@Injectable()
export class ShoppingPlansRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async owned(userId: string, id: number): Promise<ShoppingPlanRow> {
    const [row] = await this.db
      .select({ id: shoppingPlans.id, name: shoppingPlans.name, chains: shoppingPlans.chains, createdAt: shoppingPlans.createdAt })
      .from(shoppingPlans)
      .where(and(eq(shoppingPlans.id, id), eq(shoppingPlans.userId, userId)));
    if (!row) throw new NotFoundError('Shopping plan');
    return row;
  }

  list(userId: string): Promise<ShoppingPlanRow[]> {
    return this.db
      .select({ id: shoppingPlans.id, name: shoppingPlans.name, chains: shoppingPlans.chains, createdAt: shoppingPlans.createdAt })
      .from(shoppingPlans)
      .where(eq(shoppingPlans.userId, userId))
      .orderBy(desc(shoppingPlans.createdAt), desc(shoppingPlans.id));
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

  async insert(executor: DbExecutor, plan: NewShoppingPlan): Promise<number> {
    const [row] = await executor
      .insert(shoppingPlans)
      .values({ ...plan, chains: [...plan.chains] })
      .returning({ id: shoppingPlans.id });
    if (!row) throw new Error('Inserting a shopping plan returned no row');
    return row.id;
  }

  async insertDishes(executor: DbExecutor, planId: number, planned: readonly PlannedDishInput[]): Promise<void> {
    await executor
      .insert(shoppingPlanDishes)
      .values(planned.map(({ dishId, portions }, position) => ({ planId, dishId, portions, position })));
  }

  dishes(planIds: readonly number[]): Promise<{ planId: number; dishId: number; name: string; portions: number }[]> {
    if (planIds.length === 0) return Promise.resolve([]);
    return this.db
      .select({
        planId: shoppingPlanDishes.planId,
        dishId: shoppingPlanDishes.dishId,
        name: dishes.name,
        portions: shoppingPlanDishes.portions,
      })
      .from(shoppingPlanDishes)
      .innerJoin(dishes, eq(dishes.id, shoppingPlanDishes.dishId))
      .where(inArray(shoppingPlanDishes.planId, [...planIds]))
      .orderBy(asc(shoppingPlanDishes.planId), asc(shoppingPlanDishes.position));
  }

  async atHome(planId: number): Promise<Map<number, boolean>> {
    const rows = await this.db
      .select({ ingredientId: shoppingPlanAtHome.ingredientId, hasAtHome: shoppingPlanAtHome.hasAtHome })
      .from(shoppingPlanAtHome)
      .where(eq(shoppingPlanAtHome.planId, planId));
    return new Map(rows.map((row) => [row.ingredientId, row.hasAtHome]));
  }

  async setAtHome(planId: number, ingredientId: number, hasAtHome: boolean): Promise<void> {
    await this.db
      .insert(shoppingPlanAtHome)
      .values({ planId, ingredientId, hasAtHome })
      .onConflictDoUpdate({ target: [shoppingPlanAtHome.planId, shoppingPlanAtHome.ingredientId], set: { hasAtHome } });
  }

  async update(id: number, changes: UpdateShoppingPlanCommand): Promise<void> {
    await this.db.update(shoppingPlans).set(changes).where(eq(shoppingPlans.id, id));
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(shoppingPlans).where(eq(shoppingPlans.id, id));
  }
}
