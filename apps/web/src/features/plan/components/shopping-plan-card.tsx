import { Link } from 'react-router';
import { formatDate } from '@/shared/format/format-date';
import type { ShoppingPlanListItem } from '@mangia/contracts/plan';

type Props = { plan: ShoppingPlanListItem };

export function ShoppingPlanCard({ plan }: Props) {
  return (
    <Link to={`/shopping/${String(plan.id)}`} className="card block h-full p-4 transition-colors hover:border-basil">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{plan.name}</span>
        <span className="shrink-0 text-xs text-muted">{formatDate(plan.createdAt)}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {plan.dishNames.map((name) => (
          <span key={name} className="chip">
            {name}
          </span>
        ))}
      </div>
    </Link>
  );
}
