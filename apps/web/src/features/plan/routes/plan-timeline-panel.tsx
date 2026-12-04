import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { CookingPlanDetails } from '@mangia/contracts/plan';
import { useSetTaskDone } from '../api/use-set-task-done';
import { PlanTimeline } from '../components/plan-timeline';
import { toBuyCount } from '../model/shopping-list';

type Props = { plan: CookingPlanDetails; onOpenShopping: () => void };

/** The plan's timeline; ticking a task saves it as done. */
export function PlanTimelinePanel({ plan, onOpenShopping }: Props) {
  const t = useT();
  const setDone = useSetTaskDone(plan.id);
  if (plan.timeline.length === 0) return <EmptyState>{t('plan.empty')}</EmptyState>;
  return (
    <div className="max-w-3xl space-y-4">
      <ErrorAlert error={setDone.error} />
      <PlanTimeline
        tasks={plan.timeline}
        toBuyCount={toBuyCount(plan.items)}
        onToggle={(task) => {
          setDone.mutate({ key: task.key, isDone: !task.isDone });
        }}
        onOpenShopping={onOpenShopping}
      />
    </div>
  );
}
