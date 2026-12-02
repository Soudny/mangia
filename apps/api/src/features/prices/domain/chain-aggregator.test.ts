import { describe, expect, it } from 'vitest';
import { ChainAggregator, type ChainProductRow } from './chain-aggregator.js';

const products = [
  { product_id: '1', barcode: '3856021300547', name: 'Gouda 400 g', brand: 'Dukat', unit: 'g', quantity: '400' },
  { product_id: '2', barcode: 'konzum:2', name: 'No barcode' },
  { product_id: '3', barcode: '4056489074205', name: 'Mlijeko', brand: '' },
  { product_id: '4', barcode: '3856021300547', name: 'Gouda dup', brand: 'Dukat', unit: 'g', quantity: '400' },
  { product_id: '5', barcode: '4062300020313', name: 'Never priced' },
  { product_id: '6', barcode: '0000000000000', name: 'Placeholder' },
];

const prices = [
  { product_id: '1', price: '5.49', special_price: '4.99', available: '' },
  { product_id: '1', price: '5.29', special_price: '', available: '1' },
  { product_id: '1', price: '1.00', special_price: '', available: '0' },
  { product_id: '2', price: '9.99' },
  { product_id: '3', price: '1,19' },
  { product_id: '4', price: '6.00' },
  { product_id: '6', price: '1.32' },
  { product_id: '3', price: '1.29', special_price: '2.00' },
];

function aggregate(): ChainProductRow[] {
  const aggregator = new ChainAggregator('konzum', '2026-11-30');
  for (const row of products) aggregator.addProduct(row);
  for (const row of prices) aggregator.addPrice(row);
  return [...aggregator.rows()];
}

const byEan = (ean: string) => aggregate().find((row) => row.ean === ean);

describe('ChainAggregator', () => {
  it('keeps one row per barcode with min, max and average shelf price', () => {
    expect(aggregate()).toHaveLength(2);
    expect(byEan('3856021300547')).toMatchObject({
      name: 'Gouda 400 g',
      brand: 'Dukat',
      minCents: 499,
      maxCents: 600,
      avgCents: 543,
      priceDate: '2026-11-30',
    });
  });

  it('ignores a special price that is higher than the regular one', () => {
    expect(byEan('4056489074205')).toMatchObject({ minCents: 119, maxCents: 129, avgCents: 124, brand: null });
  });

  it('drops products without a barcode or without prices', () => {
    const eans = aggregate().map((row) => row.ean);

    expect(eans).not.toContain('konzum:2');
    expect(eans).not.toContain('4062300020313');
    expect(eans).not.toContain('0000000000000');
  });
});
