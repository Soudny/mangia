import type { ChainPrice, Product } from './product.js';

type Labelled = Pick<Product, 'brand' | 'name' | 'quantity' | 'unit'>;

const squash = (text: string) => text.replaceAll(/\s+/g, '').toLowerCase();

export function productLabel(product: Labelled): string {
  const name = product.name?.trim() ?? '';
  const parts: string[] = [];
  if (product.brand && !name.toLowerCase().startsWith(product.brand.toLowerCase())) parts.push(product.brand.trim());
  if (name) parts.push(name);
  if (product.quantity && product.unit) {
    const size = `${product.quantity} ${product.unit}`;
    if (!squash(name).includes(squash(size))) parts.push(size);
  }
  return parts.join(' ') || 'Unnamed product';
}

export function cheapestChain(product: Product): ChainPrice | null {
  let best: ChainPrice | null = null;
  for (const chain of product.chains) if (!best || chain.minCents < best.minCents) best = chain;
  return best;
}
