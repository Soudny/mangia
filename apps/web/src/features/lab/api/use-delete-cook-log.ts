import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateLab } from './use-invalidate-lab';

export const useDeleteCookLog = () => {
  const invalidateLab = useInvalidateLab();
  return useMutation({
    mutationFn: (id: number) => api.command('DELETE', `/lab/cook-logs/${String(id)}`),
    onSuccess: invalidateLab,
  });
};
