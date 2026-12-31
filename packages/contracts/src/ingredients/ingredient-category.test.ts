import { describe, expect, it } from 'vitest';
import { groupByCategory } from './ingredient-category.js';

describe('groupByCategory', () => {
  it('groups in the order of the store, unsorted last, keeping the order within a group', () => {
    const peas = { name: 'Peas', category: 'frozen' as const };
    const mystery = { name: 'Mystery', category: null };
    const lemon = { name: 'Lemon', category: 'produce' as const };
    const basil = { name: 'Basil', category: 'produce' as const };

    expect(groupByCategory([peas, mystery, lemon, basil])).toEqual([
      { category: 'produce', items: [lemon, basil] },
      { category: 'frozen', items: [peas] },
      { category: null, items: [mystery] },
    ]);
  });
});
