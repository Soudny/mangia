import type { Product } from '@mangia/contracts/prices';

/**
 * The products of several searches (one per name of an ingredient), each once, taking turns between the searches so
 * every name's best matches come first: "Kikiriki maslac" and "Peanut butter" both show at the top.
 */
export function mergeSearches(results: readonly (readonly Product[])[], limit: number): Product[] {
  const seen = new Set<string>();
  const merged: Product[] = [];
  const longest = Math.max(0, ...results.map((products) => products.length));
  for (let rank = 0; rank < longest && merged.length < limit; rank++) {
    for (const products of results) {
      const product = products[rank];
      if (!product || seen.has(product.ean)) continue;
      seen.add(product.ean);
      merged.push(product);
      if (merged.length === limit) break;
    }
  }
  return merged;
}
