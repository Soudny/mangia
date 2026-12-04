import { useT } from '@/shared/i18n/use-i18n';
import type { PlanTask } from '@mangia/contracts/plan';
import { keyedSteps } from '../model/timeline';

type Props = { task: PlanTask; toBuyCount: number; onOpenShopping: () => void };

/** What a task asks: how much to buy, or the session's steps. */
export function TimelineTaskBody({ task, toBuyCount, onOpenShopping }: Props) {
  const t = useT();
  if (task.kind === 'shop') {
    return (
      <p className="mt-1 text-sm">
        {t('plan.shopItems', { count: toBuyCount })}{' '}
        <button type="button" className="text-basil hover:underline" onClick={onOpenShopping}>
          {t('plan.openList')}
        </button>
      </p>
    );
  }
  if (task.steps.length === 0) return <p className="mt-1 text-sm text-muted">{t('plan.noSteps')}</p>;
  return (
    <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-sm">
      {keyedSteps(task.steps).map((step) => (
        <li key={step.key}>{step.text}</li>
      ))}
    </ol>
  );
}
