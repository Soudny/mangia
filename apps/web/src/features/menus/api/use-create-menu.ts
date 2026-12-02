import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { CreatedId } from '@mangia/contracts/common';
import type { CreateMenuCommand } from '@mangia/contracts/menus';
import { useInvalidateMenus } from './use-invalidate-menus';

export const useCreateMenu = () => {
  const invalidateMenus = useInvalidateMenus();
  return useMutation({
    mutationFn: (command: CreateMenuCommand) => api.post('/menus', command, CreatedId),
    onSuccess: invalidateMenus,
  });
};
