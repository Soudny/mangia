const MAX_NAME = 120;

/** A new plan's name when the cook gives none: the dishes it is for. */
export function defaultPlanName(dishNames: readonly string[]): string {
  const joined = dishNames.join(', ');
  return joined.length <= MAX_NAME ? joined : `${joined.slice(0, MAX_NAME - 1).trimEnd()}…`;
}
