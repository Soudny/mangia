import { describe, expect, it } from 'vitest';
import { comp, GraphBuilder, ing, item, slot } from '../../../shared/cookbook-graph/testing/test-graph.js';
import { cookingTimeline, freezableComponents } from './cooking-timeline.js';
import { planGraph } from './plan-graph.js';
import { shoppingNeeds } from './shopping-needs.js';

const planned = (...dishIds: number[]) => dishIds.map((dishId) => ({ dishId, portions: 1, versionId: null }));

// Lasagne and pasta both use the ragù, which is made with stock; both components freeze. The pasta dough does not.
const cookbook = () =>
  new GraphBuilder()
    .ingredient(1, 'Beef')
    .ingredient(2, 'Bones')
    .ingredient(3, 'Flour')
    .ingredient(4, 'Onion')
    .component(20, 'Stock', [item(ing(2)), item(ing(4), 1)], { canFreeze: true, instructions: 'Simmer [wait 1d]' })
    .component(21, 'Ragù', [item(ing(1)), item(comp(20)), item(ing(4), 1)], { canFreeze: true, instructions: 'Braise' })
    .component(22, 'Pasta dough', [item(ing(3))], { instructions: 'Knead' })
    .dish(10, 'Lasagne', [item(comp(21)), item(comp(22)), item(ing(4), 1)], { instructions: 'Bake' })
    .dish(11, 'Pasta', [item(comp(21))], { instructions: 'Boil' }).graph;

const worked = (dishes: ReturnType<typeof planned>, frozen: number[]) => {
  const graph = planGraph(cookbook(), dishes, new Set(frozen));
  const ids = dishes.map((dish) => dish.dishId);
  const { needs, problems } = shoppingNeeds(graph, dishes);
  return {
    needs,
    problems,
    made: cookingTimeline(graph, ids, { shopByMinutes: null, doneKeys: new Set() }).map((task) => task.recipe?.name),
    freezable: freezableComponents(graph, ids),
  };
};

describe('a plan with components in the freezer', () => {
  it('offers the components that can be frozen, with the dishes they are for', () => {
    expect(worked(planned(10, 11), []).freezable).toEqual([
      { id: 21, name: 'Ragù', forDishes: ['Lasagne', 'Pasta'], isFrozen: false },
      { id: 20, name: 'Stock', forDishes: ['Lasagne', 'Pasta'], isFrozen: false },
    ]);
  });

  it('neither makes a frozen one nor buys what it and its own components need, for every dish', () => {
    const { needs, made, problems, freezable } = worked(planned(10, 11), [21]);

    expect(made).toEqual(['Pasta dough', 'Lasagne', 'Pasta']);
    expect([...needs.keys()].sort()).toEqual([3, 4]);
    // What the dish itself uses of the same ingredient is still bought.
    expect(needs.get(4)?.amounts).toEqual(new Map([['', 1]]));
    expect(problems).toEqual([]);
    expect(freezable).toEqual([{ id: 21, name: 'Ragù', forDishes: ['Lasagne', 'Pasta'], isFrozen: true }]);
  });

  it('still makes the rest when only an inner component is frozen', () => {
    const { needs, made } = worked(planned(11), [20]);

    expect(made).toEqual(['Ragù', 'Pasta']);
    expect(needs.has(1)).toBe(true);
    expect(needs.has(2)).toBe(false);
    expect(needs.get(1)?.neededAheadMinutes).toBe(0);
  });

  it('makes a component the plan is there to make, frozen or not', () => {
    const { made, freezable } = worked(planned(20), [20]);

    expect(made).toEqual(['Stock']);
    expect(freezable).toEqual([]);
  });

  it('uses a frozen option of a choice', () => {
    const { graph } = new GraphBuilder()
      .ingredient(1, 'Bought dough')
      .ingredient(2, 'Flour')
      .ingredient(3, 'Yeast')
      .component(20, 'Dough', [item(ing(2)), item(ing(3))], { canFreeze: true })
      .dish(10, 'Pizza', [slot('Base', [comp(20), 'best'], [ing(1), 'good'])]);

    expect([...shoppingNeeds(planGraph(graph, planned(10), new Set()), planned(10)).needs.keys()]).toEqual([1]);
    expect(shoppingNeeds(planGraph(graph, planned(10), new Set([20])), planned(10)).needs.size).toBe(0);
  });
});
