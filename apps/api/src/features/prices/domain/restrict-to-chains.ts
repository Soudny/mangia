import type { Product } from '@mangia/contracts/prices';

export function restrictToChains(product: Product, chains: readonly string[]): Product {
  const allowed = new Set(chains);
  return {
    ...product,
    chains: product.chains.filter((price) => allowed.has(price.chain)).sort((a, b) => a.minCents - b.minCents),
  };
}
