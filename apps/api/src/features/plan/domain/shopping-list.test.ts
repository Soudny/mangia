import { describe, expect, it } from 'vitest';
import { GraphBuilder, ing, item } from '../../../shared/cookbook-graph/testing/test-graph.js';
import { defaultPlanName } from './plan-name.js';
import { itemsToBuy, toShoppingList } from './shopping-list.js';
import { shoppingNeeds } from './shopping-needs.js';

describe('toShoppingList', () => {
  const b = new GraphBuilder()
    .ingredient(1, 'Salt', { staple: true })
    .ingredient(2, 'Flour', { ean: '123', category: 'baking' })
    .ingredient(3, 'Basil')
    .dish(10, 'Bread', [item(ing(2), 333.333, 'g'), item(ing(1), 1, 'tsp'), item(ing(3))], { servings: 1 });
  const { needs } = shoppingNeeds(b.graph, [{ dishId: 10, portions: 1 }]);

  it('starts staples at home and everything else to buy, sorted by name', () => {
    const list = toShoppingList(b.graph, needs, new Map());
    expect(list.map((entry) => [entry.name, entry.hasAtHome])).toEqual([
      ['Basil', false],
      ['Flour', false],
      ['Salt', true],
    ]);
    expect(list[1]).toMatchObject({
      amounts: [{ quantity: 333.33, unit: 'g' }],
      usedBy: ['Bread'],
      products: [{ ean: '123', label: '123' }],
    });
    expect(list[0]).toMatchObject({ amounts: [], hasUnmeasured: true });
  });

  it('follows what the cook said, and buys only what is not at home', () => {
    const list = toShoppingList(
      b.graph,
      needs,
      new Map([
        [1, false],
        [3, true],
      ]),
    );
    expect(itemsToBuy(list).map((entry) => [entry.name, entry.category])).toEqual([
      ['Flour', 'baking'],
      ['Salt', null],
    ]);
  });

  it('warns of products the cook said to avoid in a dish of the plan, and only those', () => {
    const avoid = new Map([
      [
        2,
        new Map([
          ['123', { label: 'Cheap flour', dishIds: [10, 99] }],
          ['456', { label: 'Other flour', dishIds: [99] }],
        ]),
      ],
    ]);

    const good = new Map([[2, new Map([['456', { label: 'Other flour', dishIds: [10] }]])]]);

    const list = toShoppingList(b.graph, needs, new Map(), { avoid, good });

    expect(list.find((entry) => entry.name === 'Flour')?.avoid).toEqual([{ ean: '123', label: 'Cheap flour', dishNames: ['Bread'] }]);
    expect(list.find((entry) => entry.name === 'Flour')?.worksWell).toEqual([{ ean: '456', label: 'Other flour', dishNames: ['Bread'] }]);
    expect(list.find((entry) => entry.name === 'Basil')?.avoid).toEqual([]);
  });
});

describe('defaultPlanName', () => {
  it('names a plan after its dishes, shortened when long', () => {
    expect(defaultPlanName(['Pasta', 'Tiramisu'])).toBe('Pasta, Tiramisu');
    expect(defaultPlanName(['x'.repeat(200)])).toHaveLength(120);
  });
});
