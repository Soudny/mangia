import { componentIds, type CookbookGraph, type GraphLine } from '../../../shared/cookbook-graph/graph.js';

type LoopSearch = {
  graph: CookbookGraph;
  dishId: number;
  versionId: number | null;
  lines: readonly GraphLine[];
};

const componentsUsedBy = ({ graph, dishId, versionId, lines }: LoopSearch, id: number): number[] => {
  const dish = graph.dishes.get(id);
  if (!dish) return [];
  const ids = new Set<number>();
  for (const otherVersionId of dish.versionIds) {
    if (otherVersionId === versionId) continue;
    const version = graph.versions.get(otherVersionId);
    if (version) for (const component of componentIds(version.lines)) ids.add(component);
  }
  if (id === dishId) for (const component of componentIds(lines)) ids.add(component);
  return [...ids];
};

export function findLoop(graph: CookbookGraph, dishId: number, versionId: number | null, lines: readonly GraphLine[]): number[] | null {
  const search: LoopSearch = { graph, dishId, versionId, lines };
  const visited = new Set<number>();
  const path: number[] = [dishId];
  const leadsBack = (id: number): boolean => {
    if (id === dishId) return true;
    if (visited.has(id)) return false;
    visited.add(id);
    path.push(id);
    if (componentsUsedBy(search, id).some((next) => leadsBack(next))) return true;
    path.pop();
    return false;
  };

  for (const start of componentIds(lines)) {
    if (leadsBack(start)) return [...path, dishId];
  }
  return null;
}
