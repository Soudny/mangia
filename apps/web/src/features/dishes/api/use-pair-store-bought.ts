import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import { CreatedId } from '@mangia/contracts/common';
import type { PairStoreBoughtCommand } from '@mangia/contracts/dishes';

export const usePairStoreBought = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: (command: PairStoreBoughtCommand) => api.post('/dishes/store-bought-pairs', command, CreatedId),
    onSuccess: invalidateCookbook,
  });
};
