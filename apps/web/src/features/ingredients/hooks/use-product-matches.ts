import { useDebounced } from '@/shared/hooks/use-debounced';
import { usePriceStatus } from '@/shared/products/use-price-status';
import { isSearchable, useProductSearch } from '@/shared/products/use-product-search';

export const MATCH_LIMIT = 50;
const DEBOUNCE_MS = 300;

export function useProductMatches(name: string) {
  const term = useDebounced(name.trim(), DEBOUNCE_MS);
  const status = usePriceStatus();
  const search = useProductSearch(term, { isEnabled: status.data?.isConfigured !== false, limit: MATCH_LIMIT });
  return { term, status, search, isSearchable: isSearchable(term), hasMore: search.data?.length === MATCH_LIMIT };
}
