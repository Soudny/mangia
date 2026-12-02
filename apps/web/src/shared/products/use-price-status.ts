import { useQuery } from '@tanstack/react-query';
import { PriceStatus } from '@mangia/contracts/prices';
import { api } from '../api/api-client';
import { priceKeys } from '../api/query-keys';

export const usePriceStatus = () =>
  useQuery({ queryKey: priceKeys.status(), queryFn: () => api.get('/prices/status', PriceStatus), staleTime: Number.POSITIVE_INFINITY });
