import type { ResolveProblem } from '@mangia/contracts/plan';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';
import { createResolver, type Pantry } from './resolve.js';

export type MissingIngredients = { missing: Set<number>; problems: ResolveProblem[] };

export function missingIngredients(graph: CookbookGraph, pantry: Pantry, dishIds: readonly number[]): MissingIngredients {
  const { resolveDish } = createResolver(graph, pantry);
  const missing = new Set<number>();
  const problems: ResolveProblem[] = [];
  for (const id of dishIds) {
    const resolution = resolveDish(id);
    for (const ingredientId of resolution.missing) missing.add(ingredientId);
    if (resolution.problem) problems.push(resolution.problem);
  }
  return { missing, problems };
}
