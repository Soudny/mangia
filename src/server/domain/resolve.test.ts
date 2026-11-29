import { describe, expect, it } from 'vitest';
import { createResolver, isCookable, type Pantry } from './resolve.js';
import { comp, GraphBuilder, ing, item, slot } from './test-graph.js';

const pantry = (ingredientIds: number[] = [], componentIds: number[] = []): Pantry => ({
  ingredientIds: new Set(ingredientIds),
  componentIds: new Set(componentIds),
});

// 1 salt (staple), 2 basil, 3 garlic, 4 pine nuts, 5 walnuts, 6 pasta, 7 parmesan, 8 pecorino, 9 cheddar
const base = () =>
  new GraphBuilder()
    .ingredient(1, 'Salt', { staple: true })
    .ingredient(2, 'Basil')
    .ingredient(3, 'Garlic')
    .ingredient(4, 'Pine nuts')
    .ingredient(5, 'Walnuts')
    .ingredient(6, 'Pasta')
    .ingredient(7, 'Parmesan')
    .ingredient(8, 'Pecorino')
    .ingredient(9, 'Cheddar');

describe('dish resolution', () => {
  it('needs each item ingredient; staples always count as present', () => {
    const b = base().dish(10, 'Garlic pasta', [item(ing(6)), item(ing(3)), item(ing(1))]);
    const { resolveDish } = createResolver(b.graph, pantry([6]));
    const r = resolveDish(10);
    expect([...r.missing]).toEqual([3]);
    expect(r.quality).toBe('best');
    expect(r.problem).toBeNull();
    expect(isCookable(r)).toBe(false);
    expect(isCookable(createResolver(b.graph, pantry([6, 3])).resolveDish(10))).toBe(true);
  });

  it('uses the first option, best tier first, that needs nothing bought', () => {
    const b = base().dish(10, 'Pasta', [item(ing(6)), slot('Cheese', [ing(9), 'fallback'], [ing(8), 'good'], [ing(7), 'best'])]);
    const at = (...ids: number[]) => createResolver(b.graph, pantry(ids)).resolveDish(10);

    expect(at(6, 7, 8, 9).choices[0]).toMatchObject({ slotName: 'Cheese', ref: ing(7), tier: 'best' });
    expect(at(6, 8, 9).choices[0]).toMatchObject({ ref: ing(8), tier: 'good' });
    const r = at(6, 9);
    expect(r.choices[0]).toMatchObject({ ref: ing(9), tier: 'fallback' });
    expect(r.quality).toBe('fallback');
    expect(isCookable(r)).toBe(true);
  });

  it('skips options marked "no"', () => {
    const b = base().dish(10, 'Pasta', [slot('Cheese', [ing(9), 'no'], [ing(7), 'best'])]);
    const r = createResolver(b.graph, pantry([9])).resolveDish(10);
    expect(r.choices[0]!.ref).toEqual(ing(7));
    expect([...r.missing]).toEqual([7]);
  });

  it('when every option needs buying, picks the fewest purchases, better tier on ties', () => {
    const b = base()
      .component(20, 'Pesto', [item(ing(2)), item(ing(4)), item(ing(3))])
      .dish(10, 'Pasta', [slot('Sauce', [comp(20), 'best'], [ing(7), 'fallback'], [ing(8), 'good'])]);
    const r = createResolver(b.graph, pantry()).resolveDish(10);
    // Pesto needs 3 things; parmesan and pecorino need 1 each; pecorino has the better tier.
    expect(r.choices[0]).toMatchObject({ ref: ing(8), tier: 'good' });
    expect([...r.missing]).toEqual([8]);
    expect(r.quality).toBe('good');
  });

  it('counts a component as present when it is in the pantry', () => {
    const b = base().component(20, 'Pesto', [item(ing(2)), item(ing(4))]).dish(10, 'Pasta al pesto', [item(ing(6)), item(comp(20))]);
    expect(isCookable(createResolver(b.graph, pantry([6], [20])).resolveDish(10))).toBe(true);
  });

  it("otherwise resolves the component's main version recursively", () => {
    const b = base()
      .component(20, 'Pesto', [item(ing(2)), slot('Nuts', [ing(4), 'best'], [ing(5), 'good'])])
      .dish(10, 'Pasta al pesto', [item(ing(6)), item(comp(20))]);
    const r = createResolver(b.graph, pantry([6, 2, 5])).resolveDish(10);
    expect(isCookable(r)).toBe(true);
    expect(r.quality).toBe('good');
    expect(r.choices).toEqual([{ slotName: 'Nuts', ref: ing(5), tier: 'good', via: 'Pesto' }]);

    const missing = createResolver(b.graph, pantry([6])).resolveDish(10);
    expect([...missing.missing].sort()).toEqual([2, 4]);
  });

  it('uses only the main version of a component', () => {
    const b = base().component(20, 'Pesto', [item(ing(2))]).dish(10, 'Pasta', [item(comp(20))]);
    b.version(20, [item(ing(9))]);
    expect([...createResolver(b.graph, pantry()).resolveDish(10).missing]).toEqual([2]);
  });

  it('reports a missing main version', () => {
    const b = base().dish(10, 'Draft', [item(ing(6))], { noMain: true });
    expect(createResolver(b.graph, pantry()).resolveDish(10).problem).toEqual({ code: 'noMainVersion', dishName: 'Draft' });

    const nested = base().dish(21, 'Stock', [], { kind: 'component', noMain: true }).dish(10, 'Soup', [item(comp(21))]);
    const r = createResolver(nested.graph, pantry()).resolveDish(10);
    expect(r.problem).toEqual({ code: 'noMainVersion', dishName: 'Stock' });
    expect(isCookable(r)).toBe(false);
  });

  it('guards against loops', () => {
    const b = base().component(20, 'A', [item(comp(21))]).component(21, 'B', [item(comp(20))]).dish(10, 'Dish', [item(comp(20))]);
    const r = createResolver(b.graph, pantry()).resolveDish(10);
    expect(r.problem?.code).toBe('loop');
    expect(isCookable(r)).toBe(false);
  });

  it('skips a choice option that leads into a loop', () => {
    const b = base()
      .component(20, 'A', [slot('Base', [comp(20), 'best'], [ing(7), 'good'])])
      .dish(10, 'Dish', [item(comp(20))]);
    const r = createResolver(b.graph, pantry([7])).resolveDish(10);
    expect(r.problem).toBeNull();
    expect(r.choices[0]).toMatchObject({ ref: ing(7), via: 'A' });
  });

  it('reports a choice with no usable options', () => {
    const b = base().dish(10, 'Pasta', [slot('Cheese', [ing(9), 'no'])]);
    expect(createResolver(b.graph, pantry()).resolveDish(10).problem).toEqual({
      code: 'noUsableOption',
      dishName: 'Pasta',
      slotName: 'Cheese',
    });
  });
});
