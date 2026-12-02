import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';

export const useDeleteDish = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: (id: number) => api.command('DELETE', `/dishes/${String(id)}`),
    onSuccess: invalidateCookbook,
  });
};
