import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import { useShoppingPlans } from '../api/use-shopping-plans';
import { ShoppingPlanCard } from '../components/shopping-plan-card';

export function ShoppingPlansPage() {
  const t = useT();
  const plans = useShoppingPlans();
  return (
    <div>
      <PageHeader title={t('shop.plansTitle')}>
        <Link to="/cook" className="btn-primary">
          {t('shop.newPlan')}
        </Link>
      </PageHeader>
      <QueryState query={plans}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState>{t('shop.noPlansYet')}</EmptyState>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {list.map((plan) => (
                <li key={plan.id}>
                  <ShoppingPlanCard plan={plan} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
    </div>
  );
}
