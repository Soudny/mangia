import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import { CreatedId } from '@mangia/contracts/common';
import type { CreateDishCommand } from '@mangia/contracts/dishes';

export const useCreateDish = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: (command: CreateDishCommand) => api.post('/dishes', command, CreatedId),
    onSuccess: invalidateCookbook,
  });
};
