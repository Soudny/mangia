import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { CreatedId } from '@mangia/contracts/common';
import type { CreateShoppingPlanCommand } from '@mangia/contracts/plan';

export const useCreateShoppingPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: CreateShoppingPlanCommand) => api.post('/shopping-plans', command, CreatedId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.shoppingPlans() }),
  });
};
