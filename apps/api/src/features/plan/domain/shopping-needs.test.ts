import { describe, expect, it } from 'vitest';
import { comp, GraphBuilder, ing, item, slot } from '../../../shared/cookbook-graph/testing/test-graph.js';
import { scaleFactor, shoppingNeeds } from './shopping-needs.js';

const base = () =>
  new GraphBuilder()
    .ingredient(1, 'Salt', { staple: true })
    .ingredient(2, 'Flour')
    .ingredient(3, 'Eggs')
    .ingredient(4, 'Parmesan')
    .ingredient(5, 'Pecorino');

describe('shoppingNeeds', () => {
  it('needs what an ahead component uses by the time that component starts', () => {
    const b = base()
      .component(20, 'Pizza dough', [item(ing(2), 500, 'g')], { waitMinutes: 120, makeAheadMinutes: 12 * 60 })
      .dish(10, 'Pizza', [item(comp(20)), item(ing(4), 100, 'g'), item(ing(2), 10, 'g')], { waitMinutes: 30 });
    const { needs } = shoppingNeeds(b.graph, [{ dishId: 10, portions: 1 }]);
    expect(needs.get(4)?.neededAheadMinutes).toBe(30);
    expect(needs.get(2)?.neededAheadMinutes).toBe(30 + 120 + 12 * 60);
  });

  it('scales amounts by portions over servings and sums them per unit across dishes', () => {
    const b = base()
      .dish(10, 'Pasta', [item(ing(2), 200, 'g'), item(ing(3), 2), item(ing(1))], { servings: 2 })
      .dish(11, 'Cake', [item(ing(2), 0.5, 'kg'), item(ing(3), 3)], { servings: 8 });
    const { needs } = shoppingNeeds(b.graph, [
      { dishId: 10, portions: 4 },
      { dishId: 11, portions: 8 },
    ]);
    expect(needs.get(2)?.amounts).toEqual(
      new Map([
        ['g', 400],
        ['kg', 0.5],
      ]),
    );
    expect(needs.get(3)?.amounts).toEqual(new Map([['', 7]]));
    expect([...(needs.get(3)?.usedBy ?? [])]).toEqual([10, 11]);
    expect(needs.get(1)).toMatchObject({ hasUnmeasured: true, amounts: new Map() });
  });

  it('goes into components with the dish scale and follows the option a choice uses', () => {
    const b = base()
      .component(20, 'Pasta dough', [item(ing(2), 100, 'g'), item(ing(3), 1)])
      .dish(10, 'Ravioli', [item(comp(20)), slot('Cheese', [ing(5), 'no'], [ing(4), 'best'])], { servings: 2 });
    const { needs, choices } = shoppingNeeds(b.graph, [{ dishId: 10, portions: 4 }]);
    expect(needs.get(2)?.amounts).toEqual(new Map([['g', 200]]));
    expect(needs.has(4)).toBe(true);
    expect(needs.has(5)).toBe(false);
    expect(choices).toEqual([expect.objectContaining({ slotName: 'Cheese', ref: ing(4) })]);
  });

  it('reports dishes it cannot resolve', () => {
    const b = base().dish(10, 'Draft', [], { noMain: true });
    expect(shoppingNeeds(b.graph, [{ dishId: 10, portions: 2 }]).problems).toEqual([{ code: 'noMainVersion', dishName: 'Draft' }]);
  });

  it('does not scale a recipe that does not say what it serves', () => {
    expect(scaleFactor(6, null)).toBe(1);
    expect(scaleFactor(6, 4)).toBe(1.5);
  });
});
