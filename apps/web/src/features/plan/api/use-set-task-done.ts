import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import type { CookingPlanDetails } from '@mangia/contracts/plan';

type Change = { key: string; isDone: boolean };

const withTask = (plan: CookingPlanDetails, { key, isDone }: Change): CookingPlanDetails => ({
  ...plan,
  timeline: plan.timeline.map((task) => (task.key === key ? { ...task, isDone } : task)),
});

/** Ticks a timeline task off or back; the timeline updates at once. */
export const useSetTaskDone = (planId: number) => {
  const queryClient = useQueryClient();
  const key = planKeys.cookingPlan(planId);
  return useMutation({
    mutationFn: (change: Change) =>
      api.command('PUT', `/cooking-plans/${String(planId)}/tasks/${encodeURIComponent(change.key)}`, { isDone: change.isDone }),
    onMutate: (change) => {
      queryClient.setQueryData<CookingPlanDetails>(key, (plan) => (plan ? withTask(plan, change) : plan));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
};
