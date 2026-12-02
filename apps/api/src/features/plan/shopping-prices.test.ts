import { describe, expect, it, vi } from 'vitest';
import type { Product } from '@mangia/contracts/prices';
import { PricesNotSetUpError, PricesUnavailableError } from '../../shared/errors/app-error.js';
import type { PriceSource } from '../../shared/price-source/price-source.js';
import { ShoppingPrices } from './shopping-prices.js';

const product = (ean: string, chains: Record<string, number>): Product => ({
  ean,
  name: ean,
  brand: null,
  quantity: null,
  unit: null,
  chains: Object.entries(chains).map(([chain, minCents]) => ({
    chain,
    name: ean,
    brand: null,
    category: null,
    quantity: null,
    unit: null,
    minCents,
    maxCents: minCents,
    avgCents: minCents,
    priceDate: '2026-12-01',
  })),
});

const pricesFrom = (getProduct: (ean: string) => Promise<Product | null>) =>
  new ShoppingPrices({ getProduct: vi.fn(getProduct) } as unknown as PriceSource);

describe('ShoppingPrices', () => {
  it('builds a price table per product and chain', async () => {
    const prices = pricesFrom((ean) => Promise.resolve(product(ean, { konzum: 100, lidl: 90 })));

    const lookup = await prices.lookUp(['A', 'B'], ['konzum', 'lidl']);

    expect(lookup).toEqual({
      isPriced: true,
      note: null,
      prices: new Map([
        [
          'A',
          new Map([
            ['konzum', 100],
            ['lidl', 90],
          ]),
        ],
        [
          'B',
          new Map([
            ['konzum', 100],
            ['lidl', 90],
          ]),
        ],
      ]),
    });
  });

  it('notes when price lookup is not set up', async () => {
    const prices = pricesFrom(() => Promise.reject(new PricesNotSetUpError()));

    expect(await prices.lookUp(['A'], ['konzum'])).toEqual({ isPriced: false, note: 'notConfigured' });
  });

  it('notes when every lookup failed', async () => {
    const prices = pricesFrom(() => Promise.reject(new PricesUnavailableError()));

    expect(await prices.lookUp(['A', 'B'], ['konzum'])).toEqual({ isPriced: false, note: 'unavailable' });
  });

  it('notes when only some prices are missing', async () => {
    const prices = pricesFrom((ean) =>
      ean === 'A' ? Promise.reject(new PricesUnavailableError()) : Promise.resolve(product(ean, { konzum: 50 })),
    );

    const lookup = await prices.lookUp(['A', 'B'], ['konzum']);

    expect(lookup).toMatchObject({ isPriced: true, note: 'somePricesMissing' });
    expect(lookup.isPriced && [...lookup.prices.keys()]).toEqual(['B']);
  });

  it('does not hide unexpected errors', async () => {
    const prices = pricesFrom(() => Promise.reject(new Error('boom')));

    await expect(prices.lookUp(['A'], ['konzum'])).rejects.toThrow('boom');
  });
});
