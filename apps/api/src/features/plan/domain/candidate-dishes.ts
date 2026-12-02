import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';

export function candidateDishIds(graph: CookbookGraph, onMenu?: ReadonlySet<number>): number[] {
  return [...graph.dishes.values()].filter((dish) => dish.kind === 'dish' && (!onMenu || onMenu.has(dish.id))).map((dish) => dish.id);
}
