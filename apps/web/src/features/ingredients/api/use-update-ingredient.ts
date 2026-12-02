import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import type { UpdateIngredientCommand } from '@mangia/contracts/ingredients';

export const useUpdateIngredient = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: ({ id, changes }: { id: number; changes: UpdateIngredientCommand }) =>
      api.command('PATCH', `/ingredients/${String(id)}`, changes),
    onSuccess: invalidateCookbook,
  });
};
