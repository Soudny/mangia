import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { dishKeys } from '@/shared/api/query-keys';
import { DishSharing } from '@mangia/contracts/dishes';

/** Turns a dish's public link on or off; the dish page shows the answer right away. */
export const useSetDishSharing = (dishId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (isPublic: boolean) => api.put(`/dishes/${String(dishId)}/sharing`, { isPublic }, DishSharing),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dishKeys.detail(dishId) }),
  });
};
