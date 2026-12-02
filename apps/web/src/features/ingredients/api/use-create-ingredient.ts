import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import { CreatedId } from '@mangia/contracts/common';
import type { CreateIngredientCommand } from '@mangia/contracts/ingredients';

export const useCreateIngredient = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: (command: CreateIngredientCommand) => api.post('/ingredients', command, CreatedId),
    onSuccess: invalidateCookbook,
  });
};
