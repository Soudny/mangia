import { describe, expect, it } from 'vitest';
import { comp, GraphBuilder, ing, item, slot } from '../../../shared/cookbook-graph/testing/test-graph.js';
import { cookingTimeline } from './cooking-timeline.js';

const DAY = 24 * 60;
const nothingDone = { shopByMinutes: null, doneKeys: new Set<string>() };

const pizzaNight = () =>
  new GraphBuilder()
    .ingredient(1, 'Flour')
    .ingredient(2, 'Mozzarella')
    .ingredient(3, 'Basil')
    .component(20, 'Pizza dough', [item(ing(1))], { instructions: '1. Mix\n2. Knead [wait 1d]\n3. Divide [wait 2h]' })
    .component(21, 'Pesto', [item(ing(3))], { instructions: 'Blend', makeAheadMinutes: 60 })
    .dish(10, 'Pizza', [item(comp(20)), item(ing(2))], { instructions: 'Stretch, top and bake' })
    .dish(11, 'Pasta al pesto', [item(comp(21))], { instructions: 'Boil pasta\nToss with pesto' });

const when = (tasks: ReturnType<typeof cookingTimeline>) => tasks.map((task) => [task.key, task.minutesBefore]);

describe('cookingTimeline', () => {
  it('lays each session out backwards from when its recipe is needed, earliest first', () => {
    const tasks = cookingTimeline(pizzaNight().graph, [10, 11], nothingDone);
    expect(when(tasks)).toEqual([
      ['20:0', DAY + 120],
      ['20:1', 120],
      ['21:0', 60],
      ['11:0', 0],
      ['10:0', 0],
    ]);
    expect(tasks[0]).toMatchObject({
      kind: 'cook',
      recipe: { id: 20, name: 'Pizza dough', isComponent: true },
      forDishes: ['Pizza'],
      session: 1,
      sessionCount: 2,
      steps: ['Mix', 'Knead'],
      waitAfterMinutes: DAY,
    });
  });

  it('makes a component that two dishes share once, by the earlier one', () => {
    const b = new GraphBuilder()
      .component(20, 'Stock', [], { instructions: 'Simmer [wait 3h]' })
      .dish(10, 'Risotto', [item(comp(20))], { instructions: 'Stir [wait 30m]\nServe' })
      .dish(11, 'Soup', [item(comp(20))]);
    const tasks = cookingTimeline(b.graph, [10, 11], nothingDone);
    const stock = tasks.filter((task) => task.recipe?.id === 20);
    expect(stock).toHaveLength(1);
    expect(stock[0]).toMatchObject({ minutesBefore: 30 + 180, forDishes: ['Risotto', 'Soup'] });
  });

  it('follows components inside components, and the option a choice uses', () => {
    const b = new GraphBuilder()
      .ingredient(1, 'Bought sauce')
      .component(30, 'Roux', [], { instructions: 'Cook butter and flour' })
      .component(20, 'Béchamel', [item(comp(30))], { instructions: 'Whisk in milk [wait 1h]' })
      .dish(10, 'Lasagne', [slot('Sauce', [comp(20), 'best'], [ing(1), 'good'])], { instructions: 'Layer and bake' });
    const tasks = cookingTimeline(b.graph, [10], nothingDone);
    expect(when(tasks)).toEqual([
      ['30:0', 60],
      ['20:0', 60],
      ['10:0', 0],
    ]);
    expect(tasks[0]?.forDishes).toEqual(['Lasagne']);
  });

  it('puts the shopping at its time, before what starts then, and marks ticked tasks done', () => {
    const tasks = cookingTimeline(pizzaNight().graph, [10], { shopByMinutes: DAY + 120, doneKeys: new Set(['shop', '20:0']) });
    expect(tasks.slice(0, 2).map((task) => [task.key, task.isDone])).toEqual([
      ['shop', true],
      ['20:0', true],
    ]);
    expect(tasks.find((task) => task.key === '10:0')?.isDone).toBe(false);
  });

  it('leaves out a dish without a main version', () => {
    const b = new GraphBuilder().dish(10, 'Draft', [], { noMain: true });
    expect(cookingTimeline(b.graph, [10], nothingDone)).toEqual([]);
  });
});
