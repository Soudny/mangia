import { startAhead } from '@mangia/contracts/dishes';
import type { CookingPlanDetails, CookingPlanListItem } from '@mangia/contracts/plan';

/** How many days before cook day a task falls; 0 is cook day (see `startAhead`). */
const daysBefore = (minutesBefore: number): number => {
  const ahead = startAhead(minutesBefore);
  return ahead?.kind === 'days' ? ahead.days : 0;
};

/** A plan as the list of plans shows it: who it feeds, over how many days, and how far along it is. */
export function toPlanSummary(plan: CookingPlanDetails): CookingPlanListItem {
  const portions = plan.dishes.map((dish) => dish.portions);
  return {
    id: plan.id,
    name: plan.name,
    createdAt: plan.createdAt,
    isArchived: plan.isArchived,
    dishNames: plan.dishes.map((dish) => dish.name),
    portions: { min: portions.length > 0 ? Math.min(...portions) : 0, max: portions.length > 0 ? Math.max(...portions) : 0 },
    dayCount: Math.max(0, ...plan.timeline.map((task) => daysBefore(task.minutesBefore))) + 1,
    taskCount: plan.timeline.length,
    doneCount: plan.timeline.filter((task) => task.isDone).length,
  };
}
