import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { GuestOrder, MenuDetail, MenuInput, MenuLayout, MenuPatch, MenuSummary, OrderStatus } from '../../../shared/menus';
import { api } from '../../lib/api';

export function useMenus() {
  return useQuery({ queryKey: ['menus', 'list'], queryFn: () => api.get<MenuSummary[]>('/menus') });
}

export function useMenu(id: number) {
  return useQuery({ queryKey: ['menus', 'detail', id], queryFn: () => api.get<MenuDetail>(`/menus/${id}`) });
}

export function useOrders(status?: OrderStatus) {
  return useQuery({
    queryKey: ['orders', 'list', status ?? 'all'],
    queryFn: () => api.get<GuestOrder[]>(status ? `/orders?status=${status}` : '/orders'),
    refetchInterval: 30_000,
  });
}

/** New-order count for the navigation badge, polled. */
export function useNewOrderCount() {
  return useQuery({
    queryKey: ['orders', 'count'],
    queryFn: () => api.get<{ new: number }>('/orders/count'),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useMenuMutations() {
  const qc = useQueryClient();
  const opts = { onSuccess: () => qc.invalidateQueries({ queryKey: ['menus'] }) };
  return {
    create: useMutation({ mutationFn: (input: MenuInput) => api.post<{ id: number }>('/menus', input), ...opts }),
    update: useMutation({ mutationFn: ({ id, patch }: { id: number; patch: MenuPatch }) => api.patch<void>(`/menus/${id}`, patch), ...opts }),
    remove: useMutation({ mutationFn: (id: number) => api.del<void>(`/menus/${id}`), ...opts }),
    layout: useMutation({ mutationFn: ({ id, layout }: { id: number; layout: MenuLayout }) => api.put<void>(`/menus/${id}/layout`, layout), ...opts }),
    newLink: useMutation({ mutationFn: (id: number) => api.post<{ publicSlug: string }>(`/menus/${id}/new-link`), ...opts }),
  };
}

export function useOrderMutations() {
  const qc = useQueryClient();
  return {
    setStatus: useMutation({
      mutationFn: ({ id, status }: { id: number; status: OrderStatus }) => api.patch<void>(`/orders/${id}`, { status }),
      onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: ['orders'] }), qc.invalidateQueries({ queryKey: ['menus'] })]),
    }),
  };
}
