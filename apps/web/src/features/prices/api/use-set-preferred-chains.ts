import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys, priceKeys } from '@/shared/api/query-keys';
import type { SetPreferredChainsCommand } from '@mangia/contracts/prices';

export const useSetPreferredChains = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (command: SetPreferredChainsCommand) => api.command('PUT', '/stores/chains', command),
    onSuccess: () =>
      Promise.all([queryClient.invalidateQueries({ queryKey: priceKeys.all }), queryClient.invalidateQueries({ queryKey: planKeys.all })]),
  });
};
