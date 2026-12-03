import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import type { UpdateShoppingPlanCommand } from '@mangia/contracts/plan';

export const useUpdateShoppingPlan = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: UpdateShoppingPlanCommand) => api.command('PATCH', `/shopping-plans/${String(id)}`, changes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.shoppingPlans() }),
  });
};
