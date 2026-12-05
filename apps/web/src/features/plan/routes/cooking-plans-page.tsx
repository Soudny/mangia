import { useState } from 'react';
import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import { useCookingPlans } from '../api/use-cooking-plans';
import { CookingPlanRows } from './cooking-plan-rows';

/** The cooking plans in use, newest first; archived ones are kept out of the way until asked for. */
export function CookingPlansPage() {
  const t = useT();
  const plans = useCookingPlans();
  const [isShowingArchived, setIsShowingArchived] = useState(false);
  return (
    <div>
      <PageHeader title={t('shop.plansTitle')} />
      <p className="-mt-3 mb-6 max-w-prose text-muted">
        {t('shop.plansIntro')}{' '}
        <Link to="/cook" className="text-basil hover:underline">
          {t('shop.pickDishes')} →
        </Link>
      </p>
      <QueryState query={plans}>
        {(list) => {
          if (list.length === 0) return <EmptyState>{t('shop.noPlansYet')}</EmptyState>;
          const active = list.filter((plan) => !plan.isArchived);
          const archived = list.filter((plan) => plan.isArchived);
          return (
            <div className="space-y-6">
              {active.length > 0 ? <CookingPlanRows plans={active} /> : <EmptyState>{t('shop.noActivePlans')}</EmptyState>}
              {archived.length > 0 ? (
                <section>
                  <button
                    type="button"
                    className="btn-ghost px-2 py-1 text-sm"
                    aria-expanded={isShowingArchived}
                    onClick={() => {
                      setIsShowingArchived((shown) => !shown);
                    }}
                  >
                    {isShowingArchived ? t('shop.hideArchived') : t('shop.showArchived', { count: archived.length })}
                  </button>
                  {isShowingArchived ? (
                    <div className="mt-2">
                      <h2 className="mb-2 font-semibold text-muted">{t('shop.archivedTitle')}</h2>
                      <CookingPlanRows plans={archived} />
                    </div>
                  ) : null}
                </section>
              ) : null}
            </div>
          );
        }}
      </QueryState>
    </div>
  );
}
