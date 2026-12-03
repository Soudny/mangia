import { useState } from 'react';
import { centsToDecimal, parseCents } from '@mangia/contracts/money';
import { DEFAULT_VISIT_COST_CENTS, type GetStorePlansQuery } from '@mangia/contracts/plan';
import { useStorePlans } from '../api/use-store-plans';
import { isSameRequest } from '../model/same-request';

const DEFAULT_MAX_STORES = 2;

export const toStorePlansQuery = (maxStores: number, visitCost: string): GetStorePlansQuery => ({
  maxStores,
  visitCostCents: parseCents(visitCost) ?? DEFAULT_VISIT_COST_CENTS,
});

/** Compares a plan's stores when the cook asks, with how many stores to visit and what an extra stop must save. */
export function useStoreComparison(planId: number) {
  const [maxStores, setMaxStores] = useState(DEFAULT_MAX_STORES);
  const [visitCost, setVisitCost] = useState(centsToDecimal(DEFAULT_VISIT_COST_CENTS));
  const [request, setRequest] = useState<GetStorePlansQuery | null>(null);
  const plans = useStorePlans(planId, request);

  const run = () => {
    const next = toStorePlansQuery(maxStores, visitCost);
    if (isSameRequest(request, next)) void plans.refetch();
    else setRequest(next);
  };

  return { maxStores, setMaxStores, visitCost, setVisitCost, run, plans };
}
