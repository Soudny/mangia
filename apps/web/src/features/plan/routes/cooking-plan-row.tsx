import { Link } from 'react-router';
import { formatDate } from '@/shared/format/format-date';
import { useT } from '@/shared/i18n/use-i18n';
import type { CookingPlanListItem } from '@mangia/contracts/plan';
import { PlanProgress } from '../components/plan-progress';
import { PlanRowActions } from './plan-row-actions';

type Props = { plan: CookingPlanListItem };

/** One cooking plan: its dishes, who it feeds, over how many days, how far along it is, and what to do with it. */
export function CookingPlanRow({ plan }: Props) {
  const t = useT();
  const { min, max } = plan.portions;
  const facts = [
    min === max ? t('shop.servings', { count: max }) : t('shop.servingsRange', { min, max }),
    plan.dayCount > 1 ? t('shop.days', { count: plan.dayCount }) : t('shop.oneDay'),
    formatDate(plan.createdAt),
  ];
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <Link to={`/plans/${String(plan.id)}`} className="group min-w-0 flex-[1_1_16rem]">
        <span className="font-semibold group-hover:text-basil group-hover:underline">{plan.name}</span>
        <span className="block truncate text-sm">{plan.dishNames.join(', ')}</span>
        <span className="block text-xs text-muted">{facts.join(' · ')}</span>
      </Link>
      <PlanProgress done={plan.doneCount} total={plan.taskCount} />
      <PlanRowActions planId={plan.id} isArchived={plan.isArchived} />
    </li>
  );
}
