import { describe, expect, it } from 'vitest';
import type { LineInput } from '@mangia/contracts/dishes';
import { assertAllStoreBought, assertCanBeBought, buyInstead } from './store-bought.js';

const extras = { quantity: 2, unit: 'slice', note: 'toasted' };

describe('buyInstead', () => {
  it('swaps a made component for its store-bought ingredient, keeping the amount and note', () => {
    const lines: LineInput[] = [
      { kind: 'item', ref: { type: 'component', id: 7 }, ...extras },
      { kind: 'item', ref: { type: 'ingredient', id: 7 }, ...extras },
      { kind: 'item', ref: { type: 'component', id: 8 }, ...extras },
    ];

    expect(buyInstead(lines, new Map([[7, 40]]))).toEqual([
      { kind: 'item', ref: { type: 'ingredient', id: 40 }, ...extras },
      { kind: 'item', ref: { type: 'ingredient', id: 7 }, ...extras },
      { kind: 'item', ref: { type: 'component', id: 8 }, ...extras },
    ]);
  });

  it('leaves choices alone', () => {
    const slot: LineInput = {
      kind: 'slot',
      slotName: 'Bread',
      quantity: null,
      unit: null,
      note: null,
      options: [{ ref: { type: 'component', id: 7 }, tier: 'best', note: null }],
    };

    expect(buyInstead([slot], new Map([[7, 40]]))).toEqual([slot]);
  });
});

describe('store-bought rules', () => {
  it('lets only components be bought', () => {
    expect(() => {
      assertCanBeBought('component');
    }).not.toThrow();
    expect(() => {
      assertCanBeBought('dish');
    }).toThrow(expect.objectContaining({ code: 'only_components_store_bought' }));
  });

  it('needs a store-bought ingredient for every component bought instead', () => {
    expect(() => {
      assertAllStoreBought([7], new Map([[7, 40]]));
    }).not.toThrow();
    expect(() => {
      assertAllStoreBought([7, 8], new Map([[7, 40]]));
    }).toThrow(expect.objectContaining({ code: 'no_store_bought' }));
  });
});
