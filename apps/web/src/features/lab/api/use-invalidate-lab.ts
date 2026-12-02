import { useQueryClient } from '@tanstack/react-query';
import { labKeys } from '@/shared/api/query-keys';

export function useInvalidateLab() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: labKeys.all });
}
