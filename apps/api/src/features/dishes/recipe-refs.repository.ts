import { Injectable } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import type { DishKind } from '@mangia/contracts/cookbook';
import type { DbExecutor } from '../../shared/db/db.module.js';
import { dishes, ingredients } from '../../shared/db/schema.js';

const sameName = (column: typeof ingredients.name | typeof dishes.name, name: string) => sql`lower(${column}) = lower(${name})`;

/** Finds or adds the ingredients a new dish names, and finds dishes by name. Names are unique per cook, ignoring case. */
@Injectable()
export class RecipeRefsRepository {
  /** The cook's ingredient of this name, added when they have none; `isStaple` applies only to one added here. */
  async ingredientNamed(executor: DbExecutor, userId: string, name: string, isStaple = false): Promise<number> {
    const existing = await this.findIngredient(executor, userId, name);
    if (existing !== null) return existing;
    const [inserted] = await executor
      .insert(ingredients)
      .values({ userId, name, isStaple })
      .onConflictDoNothing()
      .returning({ id: ingredients.id });
    const id = inserted?.id ?? (await this.findIngredient(executor, userId, name));
    if (id === null) throw new Error('Adding an ingredient returned no row');
    return id;
  }

  async dishNamed(
    executor: DbExecutor,
    userId: string,
    name: string,
  ): Promise<{ id: number; kind: DishKind; storeBoughtIngredientId: number | null } | null> {
    const [row] = await executor
      .select({ id: dishes.id, kind: dishes.kind, storeBoughtIngredientId: dishes.storeBoughtIngredientId })
      .from(dishes)
      .where(and(eq(dishes.userId, userId), sameName(dishes.name, name)));
    return row ?? null;
  }

  private async findIngredient(executor: DbExecutor, userId: string, name: string): Promise<number | null> {
    const [row] = await executor
      .select({ id: ingredients.id })
      .from(ingredients)
      .where(and(eq(ingredients.userId, userId), sameName(ingredients.name, name)));
    return row?.id ?? null;
  }
}
