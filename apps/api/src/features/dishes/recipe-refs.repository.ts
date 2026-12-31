import { Injectable } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import type { DishKind } from '@mangia/contracts/cookbook';
import type { IngredientCategory } from '@mangia/contracts/ingredients';
import type { DbExecutor } from '../../shared/db/db.module.js';
import { dishes, ingredients } from '../../shared/db/schema.js';
import { ingredientNamedSql, nameInLang } from '../../shared/ingredient-names/ingredient-name-sql.js';

const sameName = (column: typeof dishes.name, name: string) => sql`lower(${column}) = lower(${name})`;

/**
 * Finds or adds the ingredients a new dish names, and finds dishes by name. Names are unique per cook, ignoring case;
 * an ingredient goes by its Croatian and its English name.
 */
@Injectable()
export class RecipeRefsRepository {
  /**
   * The cook's ingredient going by this name in either language, added when they have none (named in the request's
   * language); `isStaple` applies only to one added here.
   */
  async ingredientNamed(executor: DbExecutor, userId: string, name: string, isStaple = false): Promise<number> {
    const existing = await this.findIngredient(executor, userId, name);
    if (existing !== null) return existing;
    const [inserted] = await executor
      .insert(ingredients)
      .values({ userId, ...nameInLang(name), isStaple })
      .returning({ id: ingredients.id });
    if (!inserted) throw new Error('Adding an ingredient returned no row');
    return inserted.id;
  }

  /**
   * The cook's ingredient going by either of these names, added with both when they have none: an ingredient copied
   * from another cook's recipe keeps its translation and store category.
   */
  async ingredientWithNames(
    executor: DbExecutor,
    userId: string,
    names: { nameHr: string | null; nameEn: string | null; category: IngredientCategory | null; isStaple: boolean },
  ): Promise<number> {
    for (const name of [names.nameHr, names.nameEn]) {
      const existing = name ? await this.findIngredient(executor, userId, name) : null;
      if (existing !== null) return existing;
    }
    const [inserted] = await executor
      .insert(ingredients)
      .values({ userId, ...names })
      .returning({ id: ingredients.id });
    if (!inserted) throw new Error('Adding an ingredient returned no row');
    return inserted.id;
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
      .where(and(eq(ingredients.userId, userId), ingredientNamedSql(name)))
      .limit(1);
    return row?.id ?? null;
  }
}
