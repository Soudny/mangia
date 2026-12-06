import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import { CreatedId } from '@mangia/contracts/common';

/** Saves a shared recipe to the cook's cookbook; answers the new dish's id. */
export const useSaveSharedRecipe = (slug: string) => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: () => api.post(`/shared-recipes/${encodeURIComponent(slug)}/save`, {}, CreatedId),
    onSuccess: invalidateCookbook,
  });
};
