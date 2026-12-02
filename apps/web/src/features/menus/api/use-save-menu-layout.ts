import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import type { SaveMenuLayoutCommand } from '@mangia/contracts/menus';
import { useInvalidateMenus } from './use-invalidate-menus';

export const useSaveMenuLayout = () => {
  const invalidateMenus = useInvalidateMenus();
  return useMutation({
    mutationFn: ({ id, layout }: { id: number; layout: SaveMenuLayoutCommand }) =>
      api.command('PUT', `/menus/${String(id)}/layout`, layout),
    onSuccess: invalidateMenus,
  });
};
