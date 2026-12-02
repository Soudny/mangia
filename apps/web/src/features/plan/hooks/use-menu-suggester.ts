import { useState } from 'react';
import type { SuggestMenuQuery } from '@mangia/contracts/plan';
import { useMenuSuggestion } from '../api/use-menu-suggestion';
import { DEFAULT_DISH_COUNT } from '../model/dish-count';
import { isSameRequest } from '../model/same-request';

export function useMenuSuggester(menuId: number | undefined) {
  const [count, setCount] = useState(DEFAULT_DISH_COUNT);
  const [request, setRequest] = useState<SuggestMenuQuery | null>(null);
  const suggestion = useMenuSuggestion(request);

  const suggest = () => {
    const next: SuggestMenuQuery = { n: count, menuId };
    if (isSameRequest(request, next)) void suggestion.refetch();
    else setRequest(next);
  };

  return { count, setCount, suggest, suggestion };
}
