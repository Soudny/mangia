import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';

export const useUnlinkIngredientProduct = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: (id: number) => api.command('DELETE', `/ingredients/${String(id)}/product`),
    onSuccess: invalidateCookbook,
  });
};
