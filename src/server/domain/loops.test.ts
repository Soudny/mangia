import { describe, expect, it } from 'vitest';
import { findLoop } from './loops.js';
import { comp, GraphBuilder, ing, item, slot } from './test-graph.js';

describe('findLoop', () => {
  it('allows lines without components', () => {
    const b = new GraphBuilder().ingredient(1, 'Salt').dish(10, 'Soup', []);
    expect(findLoop(b.graph, 10, b.mainVersionOf(10), [item(ing(1))])).toBeNull();
  });

  it('allows using an unrelated component', () => {
    const b = new GraphBuilder().component(20, 'Stock', [item(ing(1))]).dish(10, 'Soup', []);
    expect(findLoop(b.graph, 10, b.mainVersionOf(10), [item(comp(20))])).toBeNull();
  });

  it('rejects a component that uses itself directly', () => {
    const b = new GraphBuilder().component(20, 'Stock', []);
    expect(findLoop(b.graph, 20, b.mainVersionOf(20), [item(comp(20))])).toEqual([20, 20]);
  });

  it('rejects a loop through other components', () => {
    // Pesto -> Sauce -> Pesto
    const b = new GraphBuilder().component(21, 'Sauce', [item(comp(20))]).component(20, 'Pesto', []);
    expect(findLoop(b.graph, 20, b.mainVersionOf(20), [item(comp(21))])).toEqual([20, 21, 20]);
  });

  it('rejects a loop hidden in a choice option', () => {
    const b = new GraphBuilder().component(21, 'Sauce', [item(comp(20))]).component(20, 'Pesto', []);
    const lines = [slot('Base', [ing(1), 'best'], [comp(21), 'fallback'])];
    expect(findLoop(b.graph, 20, b.mainVersionOf(20), lines)).not.toBeNull();
  });

  it('checks every version of each component, not only the main one', () => {
    const b = new GraphBuilder().component(21, 'Sauce', [item(ing(1))]).component(20, 'Pesto', []);
    b.version(21, [item(comp(20))]); // an experimental Sauce version uses Pesto
    expect(findLoop(b.graph, 20, b.mainVersionOf(20), [item(comp(21))])).toEqual([20, 21, 20]);
  });

  it("considers the dish's other versions too", () => {
    // Dough v2 uses Filling; Filling uses Dough? -> editing Filling to use Dough is a loop.
    const b = new GraphBuilder().component(30, 'Dough', []).component(31, 'Filling', []);
    b.version(30, [item(comp(31))]);
    expect(findLoop(b.graph, 31, b.mainVersionOf(31), [item(comp(30))])).toEqual([31, 30, 31]);
  });

  it('ignores the old lines of the version being replaced', () => {
    // Pesto main version uses Sauce, Sauce uses nothing -> replacing Pesto's lines is fine.
    const b = new GraphBuilder().component(21, 'Sauce', []).component(20, 'Pesto', [item(comp(21))]);
    expect(findLoop(b.graph, 21, b.mainVersionOf(21), [item(ing(1))])).toBeNull();
    // but Sauce using Pesto would now loop
    expect(findLoop(b.graph, 21, b.mainVersionOf(21), [item(comp(20))])).toEqual([21, 20, 21]);
  });

  it('handles diamonds and existing unrelated cycles without hanging', () => {
    const b = new GraphBuilder()
      .component(40, 'A', [item(comp(41)), item(comp(42))])
      .component(41, 'B', [item(comp(43))])
      .component(42, 'C', [item(comp(43))])
      .component(43, 'D', [])
      .component(50, 'X', [item(comp(51))])
      .component(51, 'Y', [item(comp(50))])
      .dish(10, 'Main', []);
    expect(findLoop(b.graph, 10, b.mainVersionOf(10), [item(comp(40)), item(comp(50))])).toBeNull();
  });
});
