import { useQueryClient } from '@tanstack/react-query';
import { menuKeys } from '@/shared/api/query-keys';

export function useInvalidateMenus() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: menuKeys.all });
}
