import { useQuery } from '@tanstack/react-query';
import { api, toQueryString } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { ShoppingPlanResult, type GetShoppingPlanQuery } from '@mangia/contracts/plan';

const NO_REQUEST: GetShoppingPlanQuery = { dishIds: [], maxStores: 0, visitCostCents: 0 };

export const useShoppingPlan = (request: GetShoppingPlanQuery | null) => {
  const query = request ?? NO_REQUEST;
  return useQuery({
    queryKey: planKeys.shopping(query),
    queryFn: () => api.get(`/plan/shopping${toQueryString(query)}`, ShoppingPlanResult),
    enabled: request !== null,
  });
};
