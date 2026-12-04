import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { Product } from '@mangia/contracts/prices';
import { api, toQueryString } from '../api/api-client';
import { priceKeys } from '../api/query-keys';

const MIN_QUERY_LENGTH = 2;
const FIVE_MINUTES = 5 * 60_000;
const MAX_ALSO = 2;

type Options = {
  isEnabled?: boolean;
  limit?: number;
  /** Other names to search by too, like an ingredient's Croatian and English names. */
  also?: readonly string[];
};

const searchPath = (q: string, limit: number, also: readonly string[]) =>
  `/prices/search${toQueryString({ q, limit })}${also.map((name) => `&also=${encodeURIComponent(name)}`).join('')}`;

export const useProductSearch = (q: string, { isEnabled = true, limit = 20, also = [] }: Options = {}) => {
  const trimmed = q.trim();
  const others = [...new Set(also.map((name) => name.trim()))]
    .filter((name) => name.length >= MIN_QUERY_LENGTH && name.toLowerCase() !== trimmed.toLowerCase())
    .slice(0, MAX_ALSO);
  return useQuery({
    queryKey: priceKeys.search(trimmed, limit, others),
    queryFn: () => api.get(searchPath(trimmed, limit, others), z.array(Product)),
    enabled: isEnabled && trimmed.length >= MIN_QUERY_LENGTH,
    staleTime: FIVE_MINUTES,
  });
};

export const isSearchable = (q: string) => q.trim().length >= MIN_QUERY_LENGTH;
