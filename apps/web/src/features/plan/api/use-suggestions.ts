import { useQuery } from '@tanstack/react-query';
import { api, toQueryString } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { Suggestions } from '@mangia/contracts/plan';

export const useSuggestions = (menuId?: number) =>
  useQuery({
    queryKey: planKeys.suggestions(menuId),
    queryFn: () => api.get(`/plan/suggestions${toQueryString({ menuId })}`, Suggestions),
  });
