import { useQueryClient } from '@tanstack/react-query';
import { cookbookDependentKeys } from './query-keys';

export function useInvalidateCookbook() {
  const queryClient = useQueryClient();
  return () => Promise.all(cookbookDependentKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}
