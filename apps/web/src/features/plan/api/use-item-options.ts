import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { ItemOptions } from '@mangia/contracts/plan';

const FIVE_MINUTES = 5 * 60_000;

export const useItemOptions = (planId: number, ingredientId: number) =>
  useQuery({
    queryKey: planKeys.itemOptions(planId, ingredientId),
    queryFn: () => api.get(`/shopping-plans/${String(planId)}/items/${String(ingredientId)}/options`, ItemOptions),
    staleTime: FIVE_MINUTES,
  });
