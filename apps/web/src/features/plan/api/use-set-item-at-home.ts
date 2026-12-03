import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import type { ShoppingPlanDetails } from '@mangia/contracts/plan';

type Change = { ingredientId: number; hasAtHome: boolean };

const withItem = (plan: ShoppingPlanDetails, { ingredientId, hasAtHome }: Change): ShoppingPlanDetails => ({
  ...plan,
  items: plan.items.map((item) => (item.ingredientId === ingredientId ? { ...item, hasAtHome } : item)),
});

/** Ticks an item as at home or to buy. The list updates at once; store prices are worked out again. */
export const useSetItemAtHome = (planId: number) => {
  const queryClient = useQueryClient();
  const key = planKeys.shoppingPlan(planId);
  return useMutation({
    mutationFn: ({ ingredientId, hasAtHome }: Change) =>
      api.command('PUT', `/shopping-plans/${String(planId)}/items/${String(ingredientId)}`, { hasAtHome }),
    onMutate: (change) => {
      queryClient.setQueryData<ShoppingPlanDetails>(key, (plan) => (plan ? withItem(plan, change) : plan));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
};
