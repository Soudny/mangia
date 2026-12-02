import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { orderKeys } from '@/shared/api/query-keys';
import { NewOrderCount } from '@mangia/contracts/menus';

const POLL_MS = 30_000;

export const useNewOrderCount = () =>
  useQuery({
    queryKey: orderKeys.newCount(),
    queryFn: () => api.get('/orders/count', NewOrderCount),
    refetchInterval: POLL_MS,
    refetchOnWindowFocus: true,
  });
