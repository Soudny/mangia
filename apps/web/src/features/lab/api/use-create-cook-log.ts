import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { CreatedId } from '@mangia/contracts/common';
import type { CreateCookLogCommand } from '@mangia/contracts/lab';
import { useInvalidateLab } from './use-invalidate-lab';

export const useCreateCookLog = () => {
  const invalidateLab = useInvalidateLab();
  return useMutation({
    mutationFn: (command: CreateCookLogCommand) => api.post('/lab/cook-logs', command, CreatedId),
    onSuccess: invalidateLab,
  });
};
