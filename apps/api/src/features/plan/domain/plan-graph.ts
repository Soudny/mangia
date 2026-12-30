import { withChosenVersions, withFrozen, type CookbookGraph } from '../../../shared/cookbook-graph/graph.js';

type PlannedVersion = { dishId: number; versionId: number | null };

/**
 * The cookbook as a plan cooks from it: each planned dish as the version picked for it, and the components the cook
 * has in the freezer already made (except one the plan is there to make).
 */
export function planGraph(graph: CookbookGraph, planned: readonly PlannedVersion[], frozen: ReadonlySet<number>): CookbookGraph {
  const chosen = new Map(planned.flatMap((dish) => (dish.versionId === null ? [] : [[dish.dishId, dish.versionId] as const])));
  const plannedIds = new Set(planned.map((dish) => dish.dishId));
  return withFrozen(withChosenVersions(graph, chosen), new Set([...frozen].filter((id) => !plannedIds.has(id))));
}
