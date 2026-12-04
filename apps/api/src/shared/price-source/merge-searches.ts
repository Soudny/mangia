import type { Product } from '@mangia/contracts/prices';

/**
 * The products of several searches (one per name of an ingredient, Croatian first), each once, in the order of the
 * searches: the Croatian name is the likelier label in a Croatian store, so its matches come before the English ones.
 */
export function mergeSearches(results: readonly (readonly Product[])[], limit: number): Product[] {
  const seen = new Set<string>();
  const merged: Product[] = [];
  for (const product of results.flat()) {
    if (merged.length === limit) break;
    if (seen.has(product.ean)) continue;
    seen.add(product.ean);
    merged.push(product);
  }
  return merged;
}
