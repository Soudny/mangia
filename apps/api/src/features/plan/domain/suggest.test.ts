import { describe, expect, it } from 'vitest';
import { GraphBuilder, ing, item, slot } from '../../../shared/cookbook-graph/testing/test-graph.js';
import type { OnHand } from './resolve.js';
import { rankDishes, suggestDishes, suggestMenu } from './suggest.js';

const onHand = (ingredientIds: number[] = [], componentIds: number[] = []): OnHand => ({
  ingredientIds: new Set(ingredientIds),
  componentIds: new Set(componentIds),
});

const resolution = (missing: number[], quality: 'best' | 'good') => ({ missing: new Set(missing), quality, choices: [], problem: null });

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
      .dish(10, 'Zucchini fritters', [item(ing(8)), item(ing(4))])
      .dish(11, 'Pomodoro', [item(ing(1)), item(ing(2)), item(ing(9))])
      .dish(12, 'Carbonara', [item(ing(1)), item(ing(4)), item(ing(5)), slot('Cheese', [ing(7), 'best'], [ing(6), 'good'])])
      .dish(13, 'Cacio', [item(ing(1)), slot('Cheese', [ing(7), 'best'], [ing(6), 'fallback'])])
      .dish(14, 'Aglio', [item(ing(1))])
      .dish(15, 'Broken', [], { noMain: true })
      .dish(16, 'Bread', [item(ing(8)), item(ing(3))]);
    const ranked = suggestDishes(b.graph, onHand([1, 2, 6, 8]), [10, 11, 12, 13, 14, 15, 16]);
    expect(ranked.map((d) => d.name)).toEqual(['Aglio', 'Pomodoro', 'Cacio', 'Bread', 'Zucchini fritters', 'Carbonara', 'Broken']);
  });

  it('is a stable comparator usable on its own', () => {
    const out = rankDishes([
      { id: 1, name: 'B', resolution: resolution([1], 'best') },
      { id: 2, name: 'A', resolution: resolution([1], 'good') },
      { id: 3, name: 'C', resolution: resolution([], 'good') },
    ]);
    expect(out.map((d) => d.id)).toEqual([3, 1, 2]);
  });
});

describe('suggestMenu', () => {
  it('greedily adds the dish bringing the fewest new ingredients', () => {
    const b = kitchen()
      .dish(10, 'Carbonara', [item(ing(1)), item(ing(4)), item(ing(5)), item(ing(7))])
      .dish(11, 'Pomodoro', [item(ing(1)), item(ing(2))])
      .dish(12, 'Cacio e pepe', [item(ing(1)), item(ing(7))])
      .dish(13, 'Frittata', [item(ing(4)), item(ing(6))]);
    const { picks, toBuy } = suggestMenu(b.graph, onHand([1]), [10, 11, 12, 13], 3);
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
    const { picks } = suggestMenu(b.graph, onHand([7]), [10, 11, 12], 5);
    expect(picks.map((p) => p.dishId)).toEqual([10, 11]);
    expect(picks[0]!.quality).toBe('fallback');

    const tie = kitchen()
      .dish(10, 'A', [slot('Cheese', [ing(6), 'best'], [ing(7), 'good'])])
      .dish(11, 'B', [item(ing(7))]);
    expect(suggestMenu(tie.graph, onHand([7]), [10, 11], 1).picks[0]!.dishId).toBe(11);
  });

  it('counts already-listed ingredients as bought, which can change choices', () => {
    const b = kitchen()
      .dish(10, 'Carbonara', [item(ing(4)), item(ing(5))])
      .dish(11, 'Cacio', [slot('Cheese', [ing(6), 'best'], [ing(5), 'fallback'], [ing(4), 'good'])]);
    const { picks, toBuy } = suggestMenu(b.graph, onHand(), [10, 11], 2);
    expect(picks.map((p) => p.dishId)).toEqual([11, 10]);
    expect(picks[1]!.newToBuy).toEqual([4, 5]);
    expect(toBuy).toEqual([6, 4, 5]);
  });
});
