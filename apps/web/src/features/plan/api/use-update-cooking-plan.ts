import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import type { UpdateCookingPlanCommand } from '@mangia/contracts/plan';

export const useUpdateCookingPlan = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: UpdateCookingPlanCommand) => api.command('PATCH', `/cooking-plans/${String(id)}`, changes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.cookingPlans() }),
  });
};
