import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { labKeys, planKeys } from '@/shared/api/query-keys';

/** Forgets a review; the dish's lab and every plan's shopping warnings follow. */
export const useDeleteReview = (dishId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.command('DELETE', `/lab/reviews/${String(id)}`),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: labKeys.dish(dishId) }),
        queryClient.invalidateQueries({ queryKey: planKeys.cookingPlans() }),
      ]),
  });
};
