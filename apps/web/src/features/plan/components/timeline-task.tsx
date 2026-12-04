import { Link } from 'react-router';
import { useTimingText } from '@/shared/format/use-timing-text';
import { useT } from '@/shared/i18n/use-i18n';
import type { PlanTask } from '@mangia/contracts/plan';
import { TimelineTaskBody } from './timeline-task-body';

type Props = { task: PlanTask; toBuyCount: number; onToggle: () => void; onOpenShopping: () => void };

/** One thing to do: the shopping, or a session of a recipe with its steps and the wait after it. */
export function TimelineTask({ task, toBuyCount, onToggle, onOpenShopping }: Props) {
  const t = useT();
  const timing = useTimingText();
  const name = task.recipe?.name ?? t('plan.shopTitle');
  const when = task.minutesBefore > 0 ? t('plan.beforeServing', { duration: timing.duration(task.minutesBefore) }) : t('plan.atServing');
  const meta = [when, task.forDishes.length > 0 ? t('plan.forDishes', { names: task.forDishes.join(', ') }) : null];
  return (
    <li className={`flex gap-3 px-3 py-3 ${task.isDone ? 'bg-paper' : ''}`}>
      <input
        type="checkbox"
        className="mt-1 size-4 shrink-0"
        checked={task.isDone}
        onChange={onToggle}
        aria-label={t('plan.markDone', { name })}
      />
      <div className={`min-w-0 flex-1 ${task.isDone ? 'text-muted' : ''}`}>
        <p className={task.isDone ? 'line-through' : 'font-semibold'}>
          {task.recipe ? (
            <Link to={`/dishes/${String(task.recipe.id)}`} className="hover:underline">
              {name}
            </Link>
          ) : (
            name
          )}
          {task.sessionCount > 1 ? (
            <span className="font-normal text-muted"> · {t('plan.session', { session: task.session, count: task.sessionCount })}</span>
          ) : null}
        </p>
        <p className="text-xs text-muted">{meta.filter((part) => part !== null).join(' · ')}</p>
        <TimelineTaskBody task={task} toBuyCount={toBuyCount} onOpenShopping={onOpenShopping} />
        {task.waitAfterMinutes > 0 ? (
          <p className="mt-1 text-sm font-semibold text-basil">
            {t('plan.waitAfter', { duration: timing.duration(task.waitAfterMinutes) })}
          </p>
        ) : null}
      </div>
    </li>
  );
}
