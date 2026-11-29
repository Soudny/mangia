import { describe, expect, it } from 'vitest';
import { rankDishes, suggestDishes, suggestMenu, unlockHints } from './suggest.js';
import type { Pantry } from './resolve.js';
import { comp, GraphBuilder, ing, item, slot } from './test-graph.js';

const pantry = (ingredientIds: number[] = [], componentIds: number[] = []): Pantry => ({
  ingredientIds: new Set(ingredientIds),
  componentIds: new Set(componentIds),
});

const kitchen = () =>
  new GraphBuilder()
    .ingredient(1, 'Pasta')
    .ingredient(2, 'Tomatoes')
    .ingredient(3, 'Basil')
    .ingredient(4, 'Eggs')
    .ingredient(5, 'Pancetta')
    .ingredient(6, 'Parmesan')
    .ingredient(7, 'Pecorino')
    .ingredient(8, 'Flour')
    .ingredient(9, 'Oil', { staple: true });

describe('rankDishes / suggestDishes', () => {
  it('ranks cookable first, then fewest missing, then quality, then name', () => {
    const b = kitchen()
      .dish(10, 'Zucchini fritters', [item(ing(8)), item(ing(4))]) // missing eggs -> 1
      .dish(11, 'Pomodoro', [item(ing(1)), item(ing(2)), item(ing(9))]) // cookable
      .dish(12, 'Carbonara', [item(ing(1)), item(ing(4)), item(ing(5)), slot('Cheese', [ing(7), 'best'], [ing(6), 'good'])]) // missing eggs, pancetta
      .dish(13, 'Cacio', [item(ing(1)), slot('Cheese', [ing(7), 'best'], [ing(6), 'fallback'])]) // cookable, fallback
      .dish(14, 'Aglio', [item(ing(1))]) // cookable, best
      .dish(15, 'Broken', [], { noMain: true })
      .dish(16, 'Bread', [item(ing(8)), item(ing(3))]); // missing basil -> 1, name after Zucchini? no: B < Z
    const ranked = suggestDishes(b.graph, pantry([1, 2, 6, 8]), [10, 11, 12, 13, 14, 15, 16]);
    expect(ranked.map((d) => d.name)).toEqual(['Aglio', 'Pomodoro', 'Cacio', 'Bread', 'Zucchini fritters', 'Carbonara', 'Broken']);
  });

  it('is a stable comparator usable on its own', () => {
    const r = (missing: number[], quality: 'best' | 'good') => ({ missing: new Set(missing), quality, choices: [], problem: null });
    const out = rankDishes([
      { id: 1, name: 'B', resolution: r([1], 'best') },
      { id: 2, name: 'A', resolution: r([1], 'good') },
      { id: 3, name: 'C', resolution: r([], 'good') },
    ]);
    expect(out.map((d) => d.id)).toEqual([3, 1, 2]);
  });
});

describe('unlockHints', () => {
  it('finds single ingredients that make dishes cookable', () => {
    const b = kitchen()
      .dish(10, 'Fritters', [item(ing(8)), item(ing(4))]) // needs eggs
      .dish(11, 'Pasta all’uovo', [item(ing(8)), item(ing(4)), item(ing(9))]) // needs eggs
      .dish(12, 'Carbonara', [item(ing(1)), item(ing(4)), item(ing(5))]) // needs eggs + pancetta: no single unlock
      .dish(13, 'Caprese', [item(ing(2)), item(ing(3))]) // needs basil
      .dish(14, 'Pomodoro', [item(ing(1)), item(ing(2))]); // already cookable
    const hints = unlockHints(b.graph, pantry([1, 2, 8]), [10, 11, 12, 13, 14]);
    expect(hints).toEqual([
      { ingredientId: 4, unlocks: [10, 11] },
      { ingredientId: 3, unlocks: [13] },
    ]);
  });

  it('considers other options of a choice', () => {
    // The chosen option (best tier, fewest) is parmesan, but buying pecorino also works.
    const b = kitchen().dish(10, 'Cacio', [item(ing(1)), slot('Cheese', [ing(6), 'best'], [ing(7), 'good'])]);
    const hints = unlockHints(b.graph, pantry([1]), [10]);
    expect(hints.map((h) => h.ingredientId).sort()).toEqual([6, 7]);
  });

  it('looks inside components and ignores staples and unresolvable dishes', () => {
    const b = kitchen()
      .component(20, 'Pesto', [item(ing(3)), item(ing(9))])
      .dish(10, 'Pasta al pesto', [item(ing(1)), item(comp(20))])
      .dish(11, 'Broken', [item(ing(5))], { noMain: true });
    expect(unlockHints(b.graph, pantry([1]), [10, 11])).toEqual([{ ingredientId: 3, unlocks: [10] }]);
  });
});

describe('suggestMenu', () => {
  it('greedily adds the dish bringing the fewest new ingredients', () => {
    const b = kitchen()
      .dish(10, 'Carbonara', [item(ing(1)), item(ing(4)), item(ing(5)), item(ing(7))])
      .dish(11, 'Pomodoro', [item(ing(1)), item(ing(2))])
      .dish(12, 'Cacio e pepe', [item(ing(1)), item(ing(7))])
      .dish(13, 'Frittata', [item(ing(4)), item(ing(6))]);
    const { picks, toBuy } = suggestMenu(b.graph, pantry([1]), [10, 11, 12, 13], 3);
    // Pomodoro (+tomatoes) ties Cacio (+pecorino) on 1 new, same quality: name decides (Cacio).
    // Then Pomodoro (+1). Then Carbonara (+eggs, pancetta, pecorino already bought = 2) vs Frittata (+eggs, parmesan = 2): name.
    expect(picks.map((p) => [p.dishId, p.newToBuy])).toEqual([
      [12, [7]],
      [11, [2]],
      [10, [4, 5]],
    ]);
    expect(toBuy).toEqual([7, 2, 4, 5]);
  });

  it('prefers better quality on ties and stops when dishes run out', () => {
    const b = kitchen()
      .dish(10, 'A fallback', [slot('Cheese', [ing(6), 'best'], [ing(7), 'fallback'])])
      .dish(11, 'B best', [item(ing(6))])
      .dish(12, 'Broken', [], { noMain: true });
    const { picks } = suggestMenu(b.graph, pantry([7]), [10, 11, 12], 5);
    // A is cookable now (fallback), B needs parmesan... A first (0 new).
    // Then B needs parmesan (1 new).
    expect(picks.map((p) => p.dishId)).toEqual([10, 11]);
    expect(picks[0]!.quality).toBe('fallback');

    // Both need nothing new; B uses its best option, A only a good one.
    const tie = kitchen().dish(10, 'A', [slot('Cheese', [ing(6), 'best'], [ing(7), 'good'])]).dish(11, 'B', [item(ing(7))]);
    expect(suggestMenu(tie.graph, pantry([7]), [10, 11], 1).picks[0]!.dishId).toBe(11);
  });

  it('counts already-listed ingredients as bought, which can change choices', () => {
    const b = kitchen()
      .dish(10, 'Carbonara', [item(ing(4)), item(ing(5))])
      .dish(11, 'Cacio', [slot('Cheese', [ing(6), 'best'], [ing(5), 'fallback'], [ing(4), 'good'])]);
    const { picks, toBuy } = suggestMenu(b.graph, pantry(), [10, 11], 2);
    expect(picks.map((p) => p.dishId)).toEqual([11, 10]);
    expect(picks[1]!.newToBuy).toEqual([4, 5]);
    expect(toBuy).toEqual([6, 4, 5]);
  });
});
