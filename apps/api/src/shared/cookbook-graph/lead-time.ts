import type { AheadComponent, RecipeTiming } from '@mangia/contracts/dishes';
import { componentIds, type CookbookGraph, type GraphLine, type GraphVersion } from './graph.js';

/** How long a recipe itself takes beyond cooking: the waits in its method, then how long before use it is made. */
export const ownMinutes = (version: Pick<GraphVersion, 'waitMinutes' | 'makeAheadMinutes'> | undefined): number =>
  (version?.waitMinutes ?? 0) + (version?.makeAheadMinutes ?? 0);

const mainVersion = (graph: CookbookGraph, dishId: number): GraphVersion | undefined => {
  const id = graph.dishes.get(dishId)?.mainVersionId;
  return id === null || id === undefined ? undefined : graph.versions.get(id);
};

/** The components a recipe always uses; a choice is left out, as it can be filled with something quicker. */
const madeComponents = (lines: readonly GraphLine[]) => componentIds(lines.filter((line) => line.kind === 'item'));

/** How long before a dish is eaten (or a component used) to start its main version, its components' leads included. */
export function dishLead(graph: CookbookGraph, dishId: number, stack: readonly number[] = []): number {
  if (stack.includes(dishId)) return 0;
  const version = mainVersion(graph, dishId);
  if (!version) return 0;
  const slowest = Math.max(0, ...aheadComponents(graph, version, [...stack, dishId]).map((component) => component.leadMinutes));
  return ownMinutes(version) + slowest;
}

/** The components a version needs started ahead, slowest first. */
export function aheadComponents(
  graph: CookbookGraph,
  version: GraphVersion,
  stack: readonly number[] = [version.dishId],
): AheadComponent[] {
  return madeComponents(version.lines)
    .map((id) => ({ id, name: graph.dishes.get(id)?.name ?? '?', leadMinutes: dishLead(graph, id, stack) }))
    .filter((component) => component.leadMinutes > 0)
    .sort((a, b) => b.leadMinutes - a.leadMinutes);
}

/** A version's timing: its own waits and make-ahead, and what its components add. */
export function versionTiming(graph: CookbookGraph, version: GraphVersion): RecipeTiming {
  const components = aheadComponents(graph, version);
  return {
    waitMinutes: version.waitMinutes ?? 0,
    makeAheadMinutes: version.makeAheadMinutes ?? null,
    leadMinutes: ownMinutes(version) + (components[0]?.leadMinutes ?? 0),
    components,
  };
}
