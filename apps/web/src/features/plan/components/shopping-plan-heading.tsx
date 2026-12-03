import { Link } from 'react-router';
import { formatDate } from '@/shared/format/format-date';
import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import type { ShoppingPlanDetails } from '@mangia/contracts/plan';
import { planDishesText } from '../model/shopping-list';

type Props = { plan: ShoppingPlanDetails; onDelete: () => void };

export function ShoppingPlanHeading({ plan, onDelete }: Props) {
  const t = useT();
  return (
    <div>
      <Link to="/shopping" className="text-sm text-muted hover:text-ink">
        ← {t('shop.plansTitle')}
      </Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{plan.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {formatDate(plan.createdAt)} · {planDishesText(plan.dishes, t)}
          </p>
          {plan.dishes.some((dish) => dish.servings === null) ? <p className="mt-1 text-xs text-muted">{t('shop.unscaled')}</p> : null}
        </div>
        <ConfirmButton onConfirm={onDelete}>{t('shop.deletePlan')}</ConfirmButton>
      </div>
    </div>
  );
}
