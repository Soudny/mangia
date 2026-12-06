import { MAX_PORTIONS, type DishSuggestion, type PlannedDishInput } from '@mangia/contracts/plan';

export type DishPick = PlannedDishInput;
export type DishVersion = DishSuggestion['versions'][number];

/** How many portions a picked dish starts at: what its recipe serves, else two. */
export const DEFAULT_PORTIONS = 2;

export const defaultPortions = (servings: number | null): number => servings ?? DEFAULT_PORTIONS;

export function togglePick(picks: readonly DishPick[], dishId: number, servings: number | null): DishPick[] {
  return picks.some((pick) => pick.dishId === dishId)
    ? picks.filter((pick) => pick.dishId !== dishId)
    : [...picks, { dishId, portions: defaultPortions(servings), versionId: null }];
}

export const clampPortions = (value: number): number => Math.max(1, Math.min(MAX_PORTIONS, Math.round(value) || 1));

export const withPortions = (picks: readonly DishPick[], dishId: number, portions: number): DishPick[] =>
  picks.map((pick) => (pick.dishId === dishId ? { ...pick, portions: clampPortions(portions) } : pick));

/** Cooks a picked dish as one of its versions; null cooks its main one. */
export const withVersion = (picks: readonly DishPick[], dishId: number, versionId: number | null): DishPick[] =>
  picks.map((pick) => (pick.dishId === dishId ? { ...pick, versionId } : pick));

/** Picks for these dishes, keeping the portions of those already picked. */
export function picksFor(dishIds: readonly number[], current: readonly DishPick[], servingsOf: (id: number) => number | null): DishPick[] {
  return dishIds.map(
    (dishId) =>
      current.find((pick) => pick.dishId === dishId) ?? { dishId, portions: defaultPortions(servingsOf(dishId)), versionId: null },
  );
}
