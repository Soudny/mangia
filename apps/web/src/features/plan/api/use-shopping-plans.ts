import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { ShoppingPlanListItem } from '@mangia/contracts/plan';

export const useShoppingPlans = () =>
  useQuery({ queryKey: planKeys.shoppingPlans(), queryFn: () => api.get('/shopping-plans', z.array(ShoppingPlanListItem)) });
