import { useQuery } from '@tanstack/react-query';
import type { Chain } from '../../../shared/chains';
import type { PreferredChains, PriceStatus, Product } from '../../../shared/prices';
import { api } from '../../lib/api';

export type ChainsResponse = PreferredChains & { chains: Chain[] };

export function usePriceStatus() {
  return useQuery({ queryKey: ['prices', 'status'], queryFn: () => api.get<PriceStatus>('/prices/status'), staleTime: Infinity });
}

export function usePreferredChains() {
  return useQuery({ queryKey: ['stores', 'chains'], queryFn: () => api.get<ChainsResponse>('/stores/chains') });
}

export function useProductSearch(q: string, enabled = true, limit = 20) {
  const trimmed = q.trim();
  return useQuery({
    queryKey: ['prices', 'search', trimmed, limit],
    queryFn: () => api.get<Product[]>(`/prices/search?q=${encodeURIComponent(trimmed)}&limit=${limit}`),
    enabled: enabled && trimmed.length >= 2,
    staleTime: 5 * 60_000,
  });
}
