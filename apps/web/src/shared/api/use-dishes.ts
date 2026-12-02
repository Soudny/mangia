import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import type { DishKind } from '@mangia/contracts/cookbook';
import { DishListItem } from '@mangia/contracts/dishes';
import { api, toQueryString } from './api-client';
import { dishKeys } from './query-keys';

export const useDishes = (kind?: DishKind) =>
  useQuery({ queryKey: dishKeys.list(kind), queryFn: () => api.get(`/dishes${toQueryString({ kind })}`, z.array(DishListItem)) });
