import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import type { SaveMenuDishesCommand } from '@mangia/contracts/menus';
import { useInvalidateMenus } from './use-invalidate-menus';

export const useSaveMenuDishes = () => {
  const invalidateMenus = useInvalidateMenus();
  return useMutation({
    mutationFn: ({ id, dishes }: { id: number; dishes: SaveMenuDishesCommand }) =>
      api.command('PUT', `/menus/${String(id)}/dishes`, dishes),
    onSuccess: invalidateMenus,
  });
};
