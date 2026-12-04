import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';

export const useDeleteCookingPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.command('DELETE', `/cooking-plans/${String(id)}`),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: planKeys.cookingPlan(id) });
      return queryClient.invalidateQueries({ queryKey: planKeys.cookingPlans() });
    },
  });
};
