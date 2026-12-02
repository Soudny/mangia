import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import type { ShoppingPlanResult } from '@mangia/contracts/plan';
import { isCheapestPlan, joinNames, planKey, shoppingResultView } from '../model/shopping-result-view';
import { PlanCard } from './plan-card';

type Props = { result: ShoppingPlanResult };

export function ShoppingResult({ result }: Props) {
  const t = useT();
  if (result.toBuy.length === 0) return <Alert kind="success">{t('shop.nothingToBuy')}</Alert>;
  const view = shoppingResultView(result);
  return (
    <div className="space-y-3">
      {result.note ? <Alert kind="info">{t(`shop.${result.note}`)}</Alert> : null}
      {view.isPriced ? (
        <p className="text-xs text-muted">
          {result.isUsingAllChains ? t('shop.chainsAll') : t('shop.chainsSome', { count: result.chainsUsed.length })}
        </p>
      ) : null}
      {view.shouldListToBuy ? (
        <div>
          <h3 className="mb-1 text-sm font-semibold">{t('cook.toBuy')}</h3>
          <p className="text-sm">{joinNames(result.toBuy)}</p>
        </div>
      ) : null}
      {view.hasNoPlans ? <p className="text-sm text-muted">{t('shop.noPlans')}</p> : null}
      {result.plans.map((plan) => (
        <PlanCard key={planKey(plan)} plan={plan} isCheapest={isCheapestPlan(plan, result.plans)} />
      ))}
      {result.unpriced.length > 0 ? (
        <p className="text-sm text-muted">
          {t('shop.unpriced', { items: joinNames(result.unpriced) })}{' '}
          <Link to="/ingredients" className="text-basil hover:underline">
            {t('shop.linkThem')}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
