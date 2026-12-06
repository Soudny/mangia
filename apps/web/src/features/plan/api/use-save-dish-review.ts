import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { labKeys, planKeys } from '@/shared/api/query-keys';
import type { SaveDishReviewCommand } from '@mangia/contracts/lab';

/** Saves a dish's review; its lab, and every plan's shopping warnings, follow. */
export const useSaveDishReview = (planId: number, dishId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: SaveDishReviewCommand) =>
      api.command('PUT', `/cooking-plans/${String(planId)}/reviews/${String(dishId)}`, command),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: planKeys.cookingPlans() }),
        queryClient.invalidateQueries({ queryKey: labKeys.dish(dishId) }),
      ]),
  });
};
