import { Inject, Injectable } from '@nestjs/common';
import { and, eq, ne, or } from 'drizzle-orm';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { ingredients } from '../../shared/db/schema.js';
import { ingredientNamedSql } from '../../shared/ingredient-names/ingredient-name-sql.js';

export type NewIngredient = { userId: string; nameHr?: string | null; nameEn?: string | null; isStaple: boolean };
export type IngredientChanges = { nameHr?: string | null; nameEn?: string | null; isStaple?: boolean };
export type LinkedProduct = { ean: string; label: string } | null;

@Injectable()
export class IngredientsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Whether the cook has an ingredient (other than `exceptId`) going by any of `names` in either language. */
  async hasNamed(userId: string, names: readonly string[], exceptId?: number): Promise<boolean> {
    if (names.length === 0) return false;
    const [row] = await this.db
      .select({ id: ingredients.id })
      .from(ingredients)
      .where(
        and(
          eq(ingredients.userId, userId),
          or(...names.map((name) => ingredientNamedSql(name))),
          exceptId === undefined ? undefined : ne(ingredients.id, exceptId),
        ),
      )
      .limit(1);
    return row !== undefined;
  }

  async insert(ingredient: NewIngredient): Promise<number> {
    const [row] = await this.db.insert(ingredients).values(ingredient).returning({ id: ingredients.id });
    if (!row) throw new Error('Inserting an ingredient returned no row');
    return row.id;
  }

  async update(id: number, changes: IngredientChanges): Promise<void> {
    await this.db.update(ingredients).set(changes).where(eq(ingredients.id, id));
  }

  async setProduct(id: number, product: LinkedProduct): Promise<void> {
    await this.db
      .update(ingredients)
      .set({ productEan: product?.ean ?? null, productLabel: product?.label ?? null })
      .where(eq(ingredients.id, id));
  }

  async delete(executor: DbExecutor, id: number): Promise<void> {
    await executor.delete(ingredients).where(eq(ingredients.id, id));
  }
}
