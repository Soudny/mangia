import { describe, expect, it } from 'vitest';
import { withChosenVersions } from './graph.js';
import { GraphBuilder, ing, item } from './testing/test-graph.js';

describe('withChosenVersions', () => {
  it('cooks a dish as the version picked for it, leaving the cookbook as it was', () => {
    const b = new GraphBuilder().ingredient(1, 'Salt').dish(10, 'Soup', [item(ing(1))]);
    const main = b.mainVersionOf(10);
    const spicy = b.version(10, []);

    const graph = withChosenVersions(b.graph, new Map([[10, spicy]]));

    expect(graph.dishes.get(10)?.mainVersionId).toBe(spicy);
    expect(b.graph.dishes.get(10)?.mainVersionId).toBe(main);
  });

  it('ignores a version of another dish', () => {
    const b = new GraphBuilder().dish(10, 'Soup', []).dish(11, 'Salad', []);

    const graph = withChosenVersions(b.graph, new Map([[10, b.mainVersionOf(11)]]));

    expect(graph.dishes.get(10)?.mainVersionId).toBe(b.mainVersionOf(10));
  });
});
