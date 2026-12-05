import { describe, expect, it } from 'vitest';
import type { ChainPrice, Product } from '@mangia/contracts/prices';
import { alternativesAt, atChains } from './item-options.js';

const price = (chain: string, minCents: number): ChainPrice => ({
  chain,
  name: 'x',
  brand: null,
  category: null,
  quantity: null,
  unit: null,
  minCents,
  maxCents: minCents,
  avgCents: minCents,
  priceDate: '2026-12-01',
});

const product = (ean: string, ...chains: ChainPrice[]): Product => ({ ean, brand: null, name: ean, quantity: null, unit: null, chains });

describe('item options', () => {
  it('keeps prices at the plan’s chains, cheapest first', () => {
    expect(
      atChains(product('1', price('lidl', 300), price('spar', 250), price('konzum', 200)), ['lidl', 'spar']).chains.map((p) => p.chain),
    ).toEqual(['spar', 'lidl']);
  });

  it('lists other products sold there, cheapest first, without the linked one', () => {
    const found = [
      product('1', price('lidl', 100)),
      product('2', price('konzum', 50)),
      product('3', price('lidl', 400)),
      product('4', price('lidl', 90)),
    ];
    expect(alternativesAt(found, ['lidl'], new Set(['1'])).map((p) => p.ean)).toEqual(['4', '3']);
  });
});
