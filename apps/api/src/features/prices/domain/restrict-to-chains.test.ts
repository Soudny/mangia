import { describe, expect, it } from 'vitest';
import type { ChainPrice, Product } from '@mangia/contracts/prices';
import { restrictToChains } from './restrict-to-chains.js';

const price = (chain: string, minCents: number): ChainPrice => ({
  chain,
  name: 'Gouda',
  brand: null,
  category: null,
  quantity: null,
  unit: null,
  minCents,
  maxCents: minCents,
  avgCents: minCents,
  priceDate: '2026-11-30',
});

const product: Product = {
  ean: '3856021300547',
  brand: 'Dukat',
  name: 'Gouda',
  quantity: null,
  unit: null,
  chains: [price('spar', 529), price('lidl', 329), price('konzum', 499)],
};

describe('restrictToChains', () => {
  it('keeps only the allowed chains, cheapest first', () => {
    const restricted = restrictToChains(product, ['konzum', 'lidl']);

    expect(restricted.chains.map((chain) => chain.chain)).toEqual(['lidl', 'konzum']);
  });

  it('leaves no chains when none are allowed', () => {
    expect(restrictToChains(product, []).chains).toEqual([]);
  });
});
