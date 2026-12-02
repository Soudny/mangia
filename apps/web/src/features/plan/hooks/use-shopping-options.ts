import { useState } from 'react';
import { centsToDecimal } from '@mangia/contracts/money';
import { DEFAULT_VISIT_COST_CENTS, type GetShoppingPlanQuery } from '@mangia/contracts/plan';
import { useShoppingPlan } from '../api/use-shopping-plan';
import { isSameRequest } from '../model/same-request';
import { toShoppingQuery } from '../model/shopping-query';

const DEFAULT_MAX_STORES = 2;

export function useShoppingOptions(dishIds: readonly number[]) {
  const [maxStores, setMaxStores] = useState(DEFAULT_MAX_STORES);
  const [visitCost, setVisitCost] = useState(centsToDecimal(DEFAULT_VISIT_COST_CENTS));
  const [request, setRequest] = useState<GetShoppingPlanQuery | null>(null);
  const plan = useShoppingPlan(request);

  const run = () => {
    const next = toShoppingQuery(dishIds, maxStores, visitCost);
    if (isSameRequest(request, next)) void plan.refetch();
    else setRequest(next);
  };

  return { maxStores, setMaxStores, visitCost, setVisitCost, run, plan };
}
