import { describe, expect, it } from 'vitest';
import { comp, GraphBuilder, ing, item } from '../../../shared/cookbook-graph/testing/test-graph.js';
import { ValidationError } from '../../../shared/errors/app-error.js';
import { assertNoRecipeLoop } from './recipe-loop.js';

describe('assertNoRecipeLoop', () => {
  it('accepts lines without a loop', () => {
    const builder = new GraphBuilder().component(20, 'Pesto', []);
    expect(() => {
      assertNoRecipeLoop(builder.graph, 20, builder.mainVersionOf(20), [item(ing(1))]);
    }).not.toThrow();
  });

  it('names the dishes on the loop path', () => {
    const builder = new GraphBuilder().component(21, 'Sauce', [item(comp(20))]).component(20, 'Pesto', []);
    let thrown: unknown;
    try {
      assertNoRecipeLoop(builder.graph, 20, builder.mainVersionOf(20), [item(comp(21))]);
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(ValidationError);
    expect(thrown).toMatchObject({ code: 'recipe_loop', params: { path: 'Pesto → Sauce → Pesto' } });
  });
});
