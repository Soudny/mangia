import type { Product } from '@mangia/contracts/prices';

const MAX_ALTERNATIVES = 6;

/** A product with only its prices at the given chains, cheapest first. */
export function atChains(product: Product, chains: readonly string[]): Product {
  const allowed = new Set(chains);
  return {
    ...product,
    chains: product.chains.filter((price) => allowed.has(price.chain)).sort((a, b) => a.minCents - b.minCents),
  };
}

const cheapest = (product: Product) => product.chains[0]?.minCents ?? Number.POSITIVE_INFINITY;

/** Other products sold at the chains, cheapest first, without those already linked. */
export function alternativesAt(found: readonly Product[], chains: readonly string[], linkedEans: ReadonlySet<string>): Product[] {
  return found
    .filter((product) => !linkedEans.has(product.ean))
    .map((product) => atChains(product, chains))
    .filter((product) => product.chains.length > 0)
    .sort((a, b) => cheapest(a) - cheapest(b))
    .slice(0, MAX_ALTERNATIVES);
}
