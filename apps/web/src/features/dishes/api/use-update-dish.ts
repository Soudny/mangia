import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import type { UpdateDishCommand } from '@mangia/contracts/dishes';

export const useUpdateDish = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: ({ id, changes }: { id: number; changes: UpdateDishCommand }) => api.command('PATCH', `/dishes/${String(id)}`, changes),
    onSuccess: invalidateCookbook,
  });
};
