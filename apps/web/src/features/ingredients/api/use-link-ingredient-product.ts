import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import type { LinkIngredientProductCommand } from '@mangia/contracts/ingredients';

export const useLinkIngredientProduct = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: ({ id, product }: { id: number; product: LinkIngredientProductCommand }) =>
      api.command('PUT', `/ingredients/${String(id)}/product`, product),
    onSuccess: invalidateCookbook,
  });
};
