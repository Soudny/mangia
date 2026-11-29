import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MenuSuggestion, PantryInput, PantryView, ShoppingPlanInput, ShoppingPlanResult, Suggestions } from '../../../shared/plan';
import { api } from '../../lib/api';

export function usePantry() {
  return useQuery({ queryKey: ['plan', 'pantry'], queryFn: () => api.get<PantryView>('/pantry') });
}

export function useSavePantry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: PantryInput) => api.put<void>('/pantry', p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['plan'] }),
  });
}

export function useSuggestions(menuId?: number) {
  return useQuery({
    queryKey: ['plan', 'suggestions', menuId ?? 'all'],
    queryFn: () => api.get<Suggestions>(menuId ? `/plan/suggestions?menuId=${menuId}` : '/plan/suggestions'),
  });
}

export function useMenuSuggestion() {
  return useMutation({
    mutationFn: ({ n, menuId }: { n: number; menuId?: number }) =>
      api.get<MenuSuggestion>(`/plan/menu-suggestion?n=${n}${menuId ? `&menuId=${menuId}` : ''}`),
  });
}

export function useShoppingPlan() {
  return useMutation({ mutationFn: (input: ShoppingPlanInput) => api.post<ShoppingPlanResult>('/plan/shopping', input) });
}
