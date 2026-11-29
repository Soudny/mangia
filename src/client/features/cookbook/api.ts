import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  DishDetail,
  DishInput,
  DishKind,
  DishPatch,
  DishSummary,
  Ingredient,
  IngredientInput,
  IngredientPatch,
  LineInput,
  LinkProductInput,
  VersionDetail,
  VersionPatch,
} from '../../../shared/cookbook';
import { api } from '../../lib/api';

export const cookbookKeys = {
  ingredients: ['ingredients'] as const,
  dishes: (kind?: DishKind) => ['dishes', 'list', kind ?? 'all'] as const,
  dish: (id: number) => ['dishes', 'detail', id] as const,
  version: (id: number) => ['versions', id] as const,
};

export function useIngredients() {
  return useQuery({ queryKey: cookbookKeys.ingredients, queryFn: () => api.get<Ingredient[]>('/ingredients') });
}

export function useDishes(kind?: DishKind) {
  return useQuery({
    queryKey: cookbookKeys.dishes(kind),
    queryFn: () => api.get<DishSummary[]>(kind ? `/dishes?kind=${kind}` : '/dishes'),
  });
}

export function useDish(id: number) {
  return useQuery({ queryKey: cookbookKeys.dish(id), queryFn: () => api.get<DishDetail>(`/dishes/${id}`) });
}

export function useVersion(id: number | null) {
  return useQuery({
    queryKey: cookbookKeys.version(id ?? 0),
    queryFn: () => api.get<VersionDetail>(`/versions/${id}`),
    enabled: id !== null,
  });
}

/** Invalidates everything derived from the cookbook. */
function useInvalidateCookbook() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ['ingredients'] }),
      qc.invalidateQueries({ queryKey: ['dishes'] }),
      qc.invalidateQueries({ queryKey: ['versions'] }),
      qc.invalidateQueries({ queryKey: ['plan'] }),
      qc.invalidateQueries({ queryKey: ['lab'] }),
      qc.invalidateQueries({ queryKey: ['menus'] }),
    ]);
}

export function useIngredientMutations() {
  const invalidate = useInvalidateCookbook();
  const opts = { onSuccess: invalidate };
  return {
    create: useMutation({ mutationFn: (input: IngredientInput) => api.post<{ id: number }>('/ingredients', input), ...opts }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: number; patch: IngredientPatch }) => api.patch<void>(`/ingredients/${id}`, patch),
      ...opts,
    }),
    remove: useMutation({ mutationFn: (id: number) => api.del<void>(`/ingredients/${id}`), ...opts }),
    link: useMutation({
      mutationFn: ({ id, product }: { id: number; product: LinkProductInput }) => api.put<void>(`/ingredients/${id}/product`, product),
      ...opts,
    }),
    unlink: useMutation({ mutationFn: (id: number) => api.del<void>(`/ingredients/${id}/product`), ...opts }),
  };
}

export function useDishMutations() {
  const invalidate = useInvalidateCookbook();
  const opts = { onSuccess: invalidate };
  return {
    create: useMutation({ mutationFn: (input: DishInput) => api.post<{ id: number }>('/dishes', input), ...opts }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: number; patch: DishPatch }) => api.patch<void>(`/dishes/${id}`, patch),
      ...opts,
    }),
    remove: useMutation({ mutationFn: (id: number) => api.del<void>(`/dishes/${id}`), ...opts }),
  };
}

export function useVersionMutations() {
  const invalidate = useInvalidateCookbook();
  const opts = { onSuccess: invalidate };
  return {
    save: useMutation({
      mutationFn: async ({ id, patch, lines }: { id: number; patch: VersionPatch; lines: LineInput[] }) => {
        await api.patch<void>(`/versions/${id}`, patch);
        await api.put<void>(`/versions/${id}/lines`, { lines });
      },
      ...opts,
    }),
    variation: useMutation({
      mutationFn: ({ id, name }: { id: number; name?: string }) => api.post<{ id: number }>(`/versions/${id}/variations`, { name }),
      ...opts,
    }),
    makeMain: useMutation({ mutationFn: (id: number) => api.post<void>(`/versions/${id}/main`), ...opts }),
    remove: useMutation({ mutationFn: (id: number) => api.del<void>(`/versions/${id}`), ...opts }),
  };
}
