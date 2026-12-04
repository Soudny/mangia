import { describe, expect, it } from 'vitest';
import { dishLead, versionTiming } from './lead-time.js';
import { comp, GraphBuilder, ing, item, slot } from './testing/test-graph.js';

const DAY = 24 * 60;

describe('dishLead', () => {
  it('is nothing for a recipe cooked all at once', () => {
    const { graph } = new GraphBuilder().ingredient(1, 'Pasta').dish(10, 'Pasta', [item(ing(1))]);
    expect(dishLead(graph, 10)).toBe(0);
  });

  it('adds the slowest component to the waits and make-ahead of the dish', () => {
    const { graph } = new GraphBuilder()
      .ingredient(1, 'Flour')
      .component(20, 'Pizza dough', [item(ing(1))], { waitMinutes: 60, makeAheadMinutes: DAY })
      .component(21, 'Tomato sauce', [], { waitMinutes: 30 })
      .dish(10, 'Pizza', [item(comp(20)), item(comp(21))], { waitMinutes: 15 });
    expect(dishLead(graph, 10)).toBe(15 + 60 + DAY);
  });

  it('follows components of components', () => {
    const { graph } = new GraphBuilder()
      .component(30, 'Starter', [], { makeAheadMinutes: DAY })
      .component(20, 'Dough', [item(comp(30))], { waitMinutes: 120 })
      .dish(10, 'Bread', [item(comp(20))]);
    expect(dishLead(graph, 10)).toBe(DAY + 120);
  });

  it('leaves choices out and stops at loops', () => {
    const { graph } = new GraphBuilder()
      .component(20, 'Slow', [item(comp(21))], { makeAheadMinutes: DAY })
      .component(21, 'Loop', [item(comp(20))], { waitMinutes: 10 })
      .dish(10, 'Dish', [slot('Base', [comp(20), 'best'])]);
    expect(dishLead(graph, 10)).toBe(0);
    expect(dishLead(graph, 20)).toBe(DAY + 10);
  });
});

describe('versionTiming', () => {
  it('lists the components to start ahead, slowest first', () => {
    const builder = new GraphBuilder()
      .component(20, 'Dough', [], { makeAheadMinutes: DAY })
      .component(21, 'Sauce', [], { waitMinutes: 30 })
      .component(22, 'Quick', [])
      .dish(10, 'Pizza', [item(comp(21)), item(comp(20)), item(comp(22))]);
    const version = builder.graph.versions.get(builder.mainVersionOf(10))!;
    expect(versionTiming(builder.graph, version)).toEqual({
      waitMinutes: 0,
      makeAheadMinutes: null,
      leadMinutes: DAY,
      components: [
        { id: 20, name: 'Dough', leadMinutes: DAY },
        { id: 21, name: 'Sauce', leadMinutes: 30 },
      ],
    });
  });
});
