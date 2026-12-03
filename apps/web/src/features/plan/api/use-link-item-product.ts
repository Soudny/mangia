import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import type { LinkIngredientProductCommand } from '@mangia/contracts/ingredients';

/** Buys an ingredient as another store product from now on, in every plan. */
export const useLinkItemProduct = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: ({ ingredientId, product }: { ingredientId: number; product: LinkIngredientProductCommand }) =>
      api.command('PUT', `/ingredients/${String(ingredientId)}/product`, product),
    onSuccess: invalidateCookbook,
  });
};
