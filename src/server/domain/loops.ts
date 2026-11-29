import { componentIds, type CookbookGraph, type GraphLine } from './graph.js';

/**
 * Would saving `lines` on a version of `dishId` make that dish contain itself,
 * directly or through components? Checks every version of each component, not
 * only the main one, because any version can become the main version later.
 *
 * Returns the offending path of dish ids (starting and ending at `dishId`), or
 * null when the lines are safe.
 */
export function findLoop(
  graph: CookbookGraph,
  dishId: number,
  versionId: number | null,
  lines: readonly GraphLine[],
): number[] | null {
  /** Components used by any version of a dish, with the edited version's lines swapped in. */
  const usedBy = (id: number): number[] => {
    const dish = graph.dishes.get(id);
    if (!dish) return [];
    const ids = new Set<number>();
    for (const vid of dish.versionIds) {
      if (vid === versionId) continue;
      const version = graph.versions.get(vid);
      if (version) for (const c of componentIds(version.lines)) ids.add(c);
    }
    if (id === dishId) for (const c of componentIds(lines)) ids.add(c);
    return [...ids];
  };

  // Depth-first search from the new lines' components, looking for a way back to dishId.
  const visited = new Set<number>();
  const path: number[] = [dishId];
  const visit = (id: number): boolean => {
    if (id === dishId) return true;
    if (visited.has(id)) return false;
    visited.add(id);
    path.push(id);
    for (const next of usedBy(id)) {
      if (visit(next)) return true;
    }
    path.pop();
    return false;
  };

  for (const start of componentIds(lines)) {
    if (visit(start)) return [...path, dishId];
  }
  return null;
}
