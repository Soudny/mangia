import { describe, expect, it } from 'vitest';
import type { Product } from '@mangia/contracts/prices';
import { mergeSearches } from './merge-searches.js';

const product = (ean: string): Product => ({ ean, name: ean, brand: null, quantity: null, unit: null, chains: [] });
const eans = (products: Product[]) => products.map((found) => found.ean);

describe('mergeSearches', () => {
  it('puts the first search’s products first and keeps each product once', () => {
    const croatian = [product('1'), product('2'), product('3')];
    const english = [product('9'), product('2'), product('8')];
    expect(eans(mergeSearches([croatian, english], 10))).toEqual(['1', '2', '3', '9', '8']);
  });

  it('stops at the limit', () => {
    expect(eans(mergeSearches([[product('1'), product('2')], [product('3')]], 2))).toEqual(['1', '2']);
  });
});
