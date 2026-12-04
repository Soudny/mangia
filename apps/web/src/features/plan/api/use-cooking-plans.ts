import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { CookingPlanListItem } from '@mangia/contracts/plan';

export const useCookingPlans = () =>
  useQuery({ queryKey: planKeys.cookingPlans(), queryFn: () => api.get('/cooking-plans', z.array(CookingPlanListItem)) });
