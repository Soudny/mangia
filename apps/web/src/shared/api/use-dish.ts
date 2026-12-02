import { useQuery } from '@tanstack/react-query';
import { DishDetails } from '@mangia/contracts/dishes';
import { api } from './api-client';
import { dishKeys } from './query-keys';

export const useDish = (id: number | null) =>
  useQuery({
    queryKey: dishKeys.detail(id ?? 0),
    queryFn: () => api.get(`/dishes/${String(id)}`, DishDetails),
    enabled: id !== null,
  });
