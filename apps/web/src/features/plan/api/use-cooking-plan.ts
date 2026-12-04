import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { CookingPlanDetails } from '@mangia/contracts/plan';

export const useCookingPlan = (id: number) =>
  useQuery({ queryKey: planKeys.cookingPlan(id), queryFn: () => api.get(`/cooking-plans/${String(id)}`, CookingPlanDetails) });
