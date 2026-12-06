import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { dishKeys } from '@/shared/api/query-keys';
import { SharedRecipe } from '@mangia/contracts/dishes';

export const useSharedRecipe = (slug: string) =>
  useQuery({
    queryKey: dishKeys.shared(slug),
    queryFn: () => api.get(`/shared-recipes/${encodeURIComponent(slug)}`, SharedRecipe),
    retry: false,
  });
