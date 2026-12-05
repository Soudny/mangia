import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';

type DeleteDishInput = { id: number; reason: string };

export const useDeleteDish = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: ({ id, reason }: DeleteDishInput) => api.command('DELETE', `/dishes/${String(id)}`, { reason }),
    onSuccess: invalidateCookbook,
  });
};
