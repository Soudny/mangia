import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CookLog, CookLogInput, DishLab, MatchupInput } from '../../../shared/lab';
import { api } from '../../lib/api';

export function useRecentCookLogs() {
  return useQuery({ queryKey: ['lab', 'recent'], queryFn: () => api.get<CookLog[]>('/lab/cook-logs?limit=30') });
}

export function useDishLab(dishId: number) {
  return useQuery({ queryKey: ['lab', 'dish', dishId], queryFn: () => api.get<DishLab>(`/lab/dishes/${dishId}`) });
}

export function useLabMutations() {
  const qc = useQueryClient();
  const opts = { onSuccess: () => qc.invalidateQueries({ queryKey: ['lab'] }) };
  return {
    logCook: useMutation({ mutationFn: (input: CookLogInput) => api.post<{ id: number }>('/lab/cook-logs', input), ...opts }),
    deleteCook: useMutation({ mutationFn: (id: number) => api.del<void>(`/lab/cook-logs/${id}`), ...opts }),
    createMatchup: useMutation({ mutationFn: (input: MatchupInput) => api.post<{ id: number }>('/lab/matchups', input), ...opts }),
    deleteMatchup: useMutation({ mutationFn: (id: number) => api.del<void>(`/lab/matchups/${id}`), ...opts }),
  };
}
