import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import { useCookingPlans } from '../api/use-cooking-plans';
import { CookingPlanCard } from '../components/cooking-plan-card';

export function CookingPlansPage() {
  const t = useT();
  const plans = useCookingPlans();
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
                  <CookingPlanCard plan={plan} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
    </div>
  );
}
