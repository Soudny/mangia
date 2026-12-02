import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateMenus } from './use-invalidate-menus';

export const useDeleteMenu = () => {
  const invalidateMenus = useInvalidateMenus();
  return useMutation({
    mutationFn: (id: number) => api.command('DELETE', `/menus/${String(id)}`),
    onSuccess: invalidateMenus,
  });
};
