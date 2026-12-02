import { useQuery } from '@tanstack/react-query';
import { api, toQueryString } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { MenuSuggestion, type SuggestMenuQuery } from '@mangia/contracts/plan';

const NO_REQUEST: SuggestMenuQuery = { n: 0 };

export const useMenuSuggestion = (request: SuggestMenuQuery | null) => {
  const query = request ?? NO_REQUEST;
  return useQuery({
    queryKey: planKeys.menuSuggestion(query.n, query.menuId),
    queryFn: () => api.get(`/plan/menu-suggestion${toQueryString({ n: query.n, menuId: query.menuId })}`, MenuSuggestion),
    enabled: request !== null,
  });
};
