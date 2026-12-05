import { asc, eq } from 'drizzle-orm';
import type { LinkedProduct } from '@mangia/contracts/ingredients';
import type { DbExecutor } from '../db/db.module.js';
import { ingredientProducts, ingredients } from '../db/schema.js';

/** The store products each of the cook's linked ingredients is bought as, the preferred one first. */
export async function linkedProductsOf(db: DbExecutor, userId: string): Promise<Map<number, LinkedProduct[]>> {
  const rows = await db
    .select({ ingredientId: ingredientProducts.ingredientId, ean: ingredientProducts.ean, label: ingredientProducts.label })
    .from(ingredientProducts)
    .innerJoin(ingredients, eq(ingredients.id, ingredientProducts.ingredientId))
    .where(eq(ingredients.userId, userId))
    .orderBy(asc(ingredientProducts.ingredientId), asc(ingredientProducts.position));
  const byIngredient = new Map<number, LinkedProduct[]>();
  for (const { ingredientId, ean, label } of rows)
    byIngredient.set(ingredientId, [...(byIngredient.get(ingredientId) ?? []), { ean, label }]);
  return byIngredient;
}
