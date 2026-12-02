import { describe, expect, it, vi } from 'vitest';
import type { Product } from '@mangia/contracts/prices';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import type { PreferredChainsRepository } from '../../../../shared/price-source/preferred-chains.repository.js';
import type { PriceSource } from '../../../../shared/price-source/price-source.js';
import { GetProduct, GetProductHandler } from './get-product.handler.js';

const chainPrice = (chain: string, minCents: number) => ({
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

const setup = (product: Product | null) => {
  const prices = { getProduct: vi.fn().mockResolvedValue(product) };
  const preferredChains = {
    forUser: vi.fn().mockResolvedValue({ selected: ['konzum', 'lidl'], effective: ['konzum', 'lidl'], isUsingAll: false }),
  };
  const handler = new GetProductHandler(prices as unknown as PriceSource, preferredChains as unknown as PreferredChainsRepository);
  return { handler, prices };
};

describe('GetProductHandler', () => {
  it("returns the product at the user's chains, cheapest first", async () => {
    const { handler, prices } = setup({
      ean: '1',
      brand: null,
      name: 'Gouda',
      quantity: null,
      unit: null,
      chains: [chainPrice('konzum', 499), chainPrice('spar', 199), chainPrice('lidl', 329)],
    });

    const product = await handler.execute(new GetProduct('user-1', '1'));

    expect(prices.getProduct).toHaveBeenCalledWith('1', ['konzum', 'lidl']);
    expect(product.chains.map((price) => price.chain)).toEqual(['lidl', 'konzum']);
  });

  it('throws NotFoundError for an unknown barcode', async () => {
    const { handler } = setup(null);

    await expect(handler.execute(new GetProduct('user-1', '1'))).rejects.toBeInstanceOf(NotFoundError);
  });
});
