import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { Product } from '@mangia/contracts/prices';
import { api, toQueryString } from '../api/api-client';
import { priceKeys } from '../api/query-keys';

const MIN_QUERY_LENGTH = 2;
const FIVE_MINUTES = 5 * 60_000;

export const useProductSearch = (q: string, { isEnabled = true, limit = 20 }: { isEnabled?: boolean; limit?: number } = {}) => {
  const trimmed = q.trim();
  return useQuery({
    queryKey: priceKeys.search(trimmed, limit),
    queryFn: () => api.get(`/prices/search${toQueryString({ q: trimmed, limit })}`, z.array(Product)),
    enabled: isEnabled && trimmed.length >= MIN_QUERY_LENGTH,
    staleTime: FIVE_MINUTES,
  });
};

export const isSearchable = (q: string) => q.trim().length >= MIN_QUERY_LENGTH;
