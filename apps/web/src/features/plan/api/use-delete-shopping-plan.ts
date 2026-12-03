import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';

export const useDeleteShoppingPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.command('DELETE', `/shopping-plans/${String(id)}`),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: planKeys.shoppingPlan(id) });
      return queryClient.invalidateQueries({ queryKey: planKeys.shoppingPlans() });
    },
  });
};
