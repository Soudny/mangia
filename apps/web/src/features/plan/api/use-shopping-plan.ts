import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { ShoppingPlanDetails } from '@mangia/contracts/plan';

export const useShoppingPlan = (id: number) =>
  useQuery({ queryKey: planKeys.shoppingPlan(id), queryFn: () => api.get(`/shopping-plans/${String(id)}`, ShoppingPlanDetails) });
