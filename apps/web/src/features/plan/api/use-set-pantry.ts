import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import type { SetPantryCommand } from '@mangia/contracts/plan';

export const useSetPantry = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: SetPantryCommand) => api.command('PUT', '/pantry', command),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.all }),
  });
};
