import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { api, toQueryString } from '@/shared/api/api-client';
import { orderKeys } from '@/shared/api/query-keys';
import { GuestOrderListItem, type OrderStatus } from '@mangia/contracts/menus';

const POLL_MS = 30_000;

export const useOrders = (status?: OrderStatus) =>
  useQuery({
    queryKey: orderKeys.list(status),
    queryFn: () => api.get(`/orders${toQueryString({ status })}`, z.array(GuestOrderListItem)),
    refetchInterval: POLL_MS,
  });
