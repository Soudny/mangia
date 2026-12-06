import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { PlanReviews } from '@mangia/contracts/lab';

export const usePlanReviews = (planId: number) =>
  useQuery({ queryKey: planKeys.reviews(planId), queryFn: () => api.get(`/cooking-plans/${String(planId)}/reviews`, PlanReviews) });
