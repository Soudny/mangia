import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { CreatedId } from '@mangia/contracts/common';
import type { CreateMatchupCommand } from '@mangia/contracts/lab';
import { useInvalidateLab } from './use-invalidate-lab';

export const useCreateMatchup = () => {
  const invalidateLab = useInvalidateLab();
  return useMutation({
    mutationFn: (command: CreateMatchupCommand) => api.post('/lab/matchups', command, CreatedId),
    onSuccess: invalidateLab,
  });
};
