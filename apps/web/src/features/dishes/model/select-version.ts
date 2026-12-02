import type { DishDetails } from '@mangia/contracts/dishes';

export function selectVersionId(dish: DishDetails, requested: string | null): number | null {
  const requestedId = Number(requested);
  if (dish.versions.some((version) => version.id === requestedId)) return requestedId;
  return fallbackVersionId(dish);
}

export const fallbackVersionId = (dish: DishDetails): number | null => dish.mainVersionId ?? dish.versions[0]?.id ?? null;
