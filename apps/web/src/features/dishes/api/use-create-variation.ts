import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import { CreatedId } from '@mangia/contracts/common';
import type { CreateVariationCommand } from '@mangia/contracts/dishes';

export const useCreateVariation = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: ({ id, command }: { id: number; command: CreateVariationCommand }) =>
      api.post(`/versions/${String(id)}/variations`, command, CreatedId),
    onSuccess: invalidateCookbook,
  });
};
