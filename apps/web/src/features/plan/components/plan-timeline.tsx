import { useT } from '@/shared/i18n/use-i18n';
import type { PlanTask } from '@mangia/contracts/plan';
import { doneCount, timelineDays } from '../model/timeline';
import { TimelineTask } from './timeline-task';

type Props = {
  tasks: readonly PlanTask[];
  toBuyCount: number;
  onToggle: (task: PlanTask) => void;
  onOpenShopping: () => void;
};

/** What to do for the meal, day by day up to cook day. */
export function PlanTimeline({ tasks, toBuyCount, onToggle, onOpenShopping }: Props) {
  const t = useT();
  const dayTitle = (days: number) => {
    if (days === 0) return t('plan.cookDay');
    return days === 1 ? t('plan.dayBefore') : t('plan.daysBefore', { count: days });
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-muted">{t('plan.timelineHelp')}</p>
        <p className="num text-sm text-muted">{t('plan.doneCount', { done: doneCount(tasks), total: tasks.length })}</p>
      </div>
      {timelineDays(tasks).map((day) => (
        <section key={day.daysBefore}>
          <h2 className="mb-2 font-semibold">{dayTitle(day.daysBefore)}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
            {day.tasks.map((task) => (
              <TimelineTask
                key={task.key}
                task={task}
                toBuyCount={toBuyCount}
                onToggle={() => {
                  onToggle(task);
                }}
                onOpenShopping={onOpenShopping}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
