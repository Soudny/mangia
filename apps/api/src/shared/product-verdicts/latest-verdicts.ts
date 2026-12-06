import type { ProductVerdict } from '@mangia/contracts/lab';

/** A product's verdict for an ingredient of a dish, from the review it was given in. */
export type JudgedRow = {
  dishId: number;
  ingredientId: number;
  ean: string;
  label: string;
  verdict: ProductVerdict;
  cookedAt: string;
};

/** Keeps the first word on each product for each ingredient of each dish: given newest first, the latest. */
export function latestVerdicts(rows: readonly JudgedRow[]): JudgedRow[] {
  const seen = new Set<string>();
  return rows.filter((row) => {
    const key = `${row.dishId}:${row.ingredientId}:${row.ean}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** For each ingredient, the products given one verdict and the dishes they were given it in. */
export type JudgedProducts = ReadonlyMap<number, ReadonlyMap<string, { label: string; dishIds: number[] }>>;

/** What the cook's reviews say of products in the dishes: those to avoid, and those that work well. */
export type DishVerdicts = { avoid: JudgedProducts; good: JudgedProducts };

export const dishVerdicts = (rows: readonly JudgedRow[]): DishVerdicts => ({
  avoid: productsJudged(rows, 'avoid'),
  good: productsJudged(rows, 'good'),
});

export function productsJudged(rows: readonly JudgedRow[], verdict: ProductVerdict): JudgedProducts {
  const byIngredient = new Map<number, Map<string, { label: string; dishIds: number[] }>>();
  for (const row of rows) {
    if (row.verdict !== verdict) continue;
    const products = byIngredient.get(row.ingredientId) ?? new Map<string, { label: string; dishIds: number[] }>();
    const product = products.get(row.ean) ?? { label: row.label, dishIds: [] };
    product.dishIds.push(row.dishId);
    byIngredient.set(row.ingredientId, products.set(row.ean, product));
  }
  return byIngredient;
}
