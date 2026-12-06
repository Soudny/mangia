import { describe, expect, it } from 'vitest';
import { latestVerdicts, productsJudged, type JudgedRow } from './latest-verdicts.js';

const row = (overrides: Partial<JudgedRow>): JudgedRow => ({
  dishId: 1,
  ingredientId: 10,
  ean: '3850000000001',
  label: 'Brand A',
  verdict: 'good',
  cookedAt: '2026-12-01',
  ...overrides,
});

describe('latestVerdicts', () => {
  it('keeps the newest word on a product for an ingredient of a dish', () => {
    const newest = row({ verdict: 'avoid', cookedAt: '2026-12-05' });

    expect(latestVerdicts([newest, row({})])).toEqual([newest]);
  });

  it('keeps products of other dishes and ingredients apart', () => {
    const rows = [row({}), row({ dishId: 2 }), row({ ingredientId: 11 }), row({ ean: '3850000000002' })];

    expect(latestVerdicts(rows)).toHaveLength(4);
  });
});

describe('productsJudged', () => {
  it('collects, per ingredient, the products to avoid and in which dishes', () => {
    const avoided = productsJudged(
      [row({ verdict: 'avoid' }), row({ verdict: 'avoid', dishId: 2 }), row({ ean: '3850000000002' })],
      'avoid',
    );

    expect(avoided.get(10)?.get('3850000000001')).toEqual({ label: 'Brand A', dishIds: [1, 2] });
    expect(avoided.get(10)?.has('3850000000002')).toBe(false);
  });
});
