import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import type { UpdateMenuCommand } from '@mangia/contracts/menus';
import { useInvalidateMenus } from './use-invalidate-menus';

export const useUpdateMenu = () => {
  const invalidateMenus = useInvalidateMenus();
  return useMutation({
    mutationFn: ({ id, changes }: { id: number; changes: UpdateMenuCommand }) => api.command('PATCH', `/menus/${String(id)}`, changes),
    onSuccess: invalidateMenus,
  });
};
