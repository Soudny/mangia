import { useMutation } from '@tanstack/react-query';
import type { LinkedProduct } from '@mangia/contracts/ingredients';
import { api } from './api-client';
import { useInvalidateCookbook } from './use-invalidate-cookbook';

/** Sets the store products an ingredient is bought as, in every plan: the preferred one first, then alternatives. */
export const useSetIngredientProducts = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: ({ ingredientId, products }: { ingredientId: number; products: LinkedProduct[] }) =>
      api.command('PUT', `/ingredients/${String(ingredientId)}/products`, { products }),
    onSuccess: invalidateCookbook,
  });
};
