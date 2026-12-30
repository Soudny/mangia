import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';

type Change = { componentId: number; isFrozen: boolean };

/** Says a component is premade in the freezer, or not. The server works the shopping, timeline and prices out again. */
export const useSetComponentFrozen = (planId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ componentId, isFrozen }: Change) =>
      api.command('PUT', `/cooking-plans/${String(planId)}/frozen/${String(componentId)}`, { isFrozen }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: planKeys.all }),
  });
};
