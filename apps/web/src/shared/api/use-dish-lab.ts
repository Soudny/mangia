import { useQuery } from '@tanstack/react-query';
import { DishLabDetails } from '@mangia/contracts/lab';
import { api } from './api-client';
import { labKeys } from './query-keys';

export const useDishLab = (dishId: number) =>
  useQuery({ queryKey: labKeys.dish(dishId), queryFn: () => api.get(`/lab/dishes/${String(dishId)}`, DishLabDetails) });
