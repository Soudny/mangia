import type { StorePlan, StorePlansResult } from '@mangia/contracts/plan';

export type ShoppingResultView = {
  isPriced: boolean;
  hasNoPlans: boolean;
};

export function shoppingResultView(result: StorePlansResult): ShoppingResultView {
  const isPriced = result.note !== 'notConfigured' && result.note !== 'unavailable';
  return {
    isPriced,
    hasNoPlans: isPriced && result.plans.length === 0 && result.note === null && result.unpriced.length < result.toBuyCount,
  };
}

export function isCheapestPlan(plan: StorePlan, plans: readonly StorePlan[]): boolean {
  const cheapest = Math.min(...plans.map((other) => other.totalCents));
  return plan.totalCents === cheapest && plan.uncovered.length === plans[0]?.uncovered.length;
}

export const planKey = (plan: StorePlan): string => `${plan.chains.join('+')}${plan.isSingleStore ? '-single' : ''}`;

export const joinNames = (items: readonly { name: string }[]): string => items.map((item) => item.name).join(', ');
