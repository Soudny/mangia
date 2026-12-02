import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import type { LineInput, UpdateVersionCommand } from '@mangia/contracts/dishes';

type SaveVersion = { id: number; changes: UpdateVersionCommand; lines: LineInput[] };

export const useSaveVersion = () => {
  const invalidateCookbook = useInvalidateCookbook();
  return useMutation({
    mutationFn: async ({ id, changes, lines }: SaveVersion) => {
      await api.command('PATCH', `/versions/${String(id)}`, changes);
      await api.command('PUT', `/versions/${String(id)}/lines`, { lines });
    },
    onSuccess: invalidateCookbook,
  });
};
