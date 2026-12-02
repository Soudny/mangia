export const DEFAULT_DISH_COUNT = 3;
export const MAX_DISH_COUNT = 20;

export function clampDishCount(value: string): number {
  return Math.max(1, Math.min(MAX_DISH_COUNT, Number(value) || 1));
}
