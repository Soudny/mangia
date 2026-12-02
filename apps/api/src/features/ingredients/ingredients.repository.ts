import { Inject, Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { ingredients, pantryItems } from '../../shared/db/schema.js';

export type NewIngredient = { userId: string; name: string; isStaple: boolean };
export type IngredientChanges = { name?: string; isStaple?: boolean };
export type LinkedProduct = { ean: string; label: string } | null;

@Injectable()
export class IngredientsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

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

  async removeFromPantry(executor: DbExecutor, userId: string, id: number): Promise<void> {
    await executor
      .delete(pantryItems)
      .where(and(eq(pantryItems.userId, userId), eq(pantryItems.itemType, 'ingredient'), eq(pantryItems.itemId, id)));
  }
}
