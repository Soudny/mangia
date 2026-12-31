import { Inject, Injectable } from '@nestjs/common';
import { and, eq, ne, or } from 'drizzle-orm';
import type { IngredientCategory, LinkedProduct } from '@mangia/contracts/ingredients';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { ingredientProducts, ingredients } from '../../shared/db/schema.js';
import { ingredientNamedSql } from '../../shared/ingredient-names/ingredient-name-sql.js';

export type NewIngredient = { userId: string; nameHr?: string | null; nameEn?: string | null; isStaple: boolean };
export type IngredientChanges = { nameHr?: string | null; nameEn?: string | null; isStaple?: boolean; category?: IngredientCategory };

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

  /** Replaces an ingredient's products with these, in this order. */
  async setProducts(id: number, products: readonly LinkedProduct[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(ingredientProducts).where(eq(ingredientProducts.ingredientId, id));
      if (products.length === 0) return;
      await tx
        .insert(ingredientProducts)
        .values(products.map((product, position) => ({ ingredientId: id, ean: product.ean, label: product.label, position })));
    });
  }

  async delete(executor: DbExecutor, id: number): Promise<void> {
    await executor.delete(ingredients).where(eq(ingredients.id, id));
  }
}
