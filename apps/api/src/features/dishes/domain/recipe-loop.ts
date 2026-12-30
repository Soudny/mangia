import type { CookbookGraph, GraphLine } from '../../../shared/cookbook-graph/graph.js';
import { ValidationError } from '../../../shared/errors/app-error.js';
import { findLoop } from './find-loop.js';

export function assertNoRecipeLoop(graph: CookbookGraph, dishId: number, versionId: number | null, lines: readonly GraphLine[]): void {
  const loop = findLoop(graph, dishId, versionId, lines);
  if (!loop) return;
  const path = loop.map((id) => graph.dishes.get(id)?.name ?? String(id)).join(' → ');
  throw new ValidationError('recipe_loop', `This would make the recipe contain itself: ${path}`, { params: { path } });
}
