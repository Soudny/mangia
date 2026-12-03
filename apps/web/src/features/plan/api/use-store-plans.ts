import { useQuery } from '@tanstack/react-query';
import { api, toQueryString } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { StorePlansResult, type GetStorePlansQuery } from '@mangia/contracts/plan';

const NO_REQUEST: GetStorePlansQuery = { maxStores: 0, visitCostCents: 0 };

export const useStorePlans = (planId: number, request: GetStorePlansQuery | null) => {
  const query = request ?? NO_REQUEST;
  return useQuery({
    queryKey: planKeys.storePlans(planId, query),
    queryFn: () => api.get(`/shopping-plans/${String(planId)}/store-plans${toQueryString(query)}`, StorePlansResult),
    enabled: request !== null,
  });
};
