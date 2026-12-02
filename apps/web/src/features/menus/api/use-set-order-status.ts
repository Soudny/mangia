import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { menuKeys, orderKeys } from '@/shared/api/query-keys';
import type { OrderStatus } from '@mangia/contracts/menus';

export const useSetOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) => api.command('PATCH', `/orders/${String(id)}`, { status }),
    onSuccess: () =>
      Promise.all([queryClient.invalidateQueries({ queryKey: orderKeys.all }), queryClient.invalidateQueries({ queryKey: menuKeys.all })]),
  });
};
