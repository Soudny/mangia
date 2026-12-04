import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { CreatedId } from '@mangia/contracts/common';
import type { CreateCookingPlanCommand } from '@mangia/contracts/plan';

export const useCreateCookingPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: CreateCookingPlanCommand) => api.post('/cooking-plans', command, CreatedId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.cookingPlans() }),
  });
};
