import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateMenus } from './use-invalidate-menus';

export const useRegenerateMenuLink = () => {
  const invalidateMenus = useInvalidateMenus();
  return useMutation({
    mutationFn: (id: number) => api.command('POST', `/menus/${String(id)}/new-link`),
    onSuccess: invalidateMenus,
  });
};
