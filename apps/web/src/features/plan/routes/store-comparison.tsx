import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Spinner } from '@/shared/ui/spinner';
import { ShoppingOptionsForm } from '../components/shopping-options-form';
import { ShoppingResult } from '../components/shopping-result';
import { useStoreComparison } from '../hooks/use-store-comparison';

type Props = { planId: number; toBuyCount: number };

export function StoreComparison({ planId, toBuyCount }: Props) {
  const t = useT();
  const { maxStores, setMaxStores, visitCost, setVisitCost, run, plans } = useStoreComparison(planId);
  return (
    <section className="card space-y-4 p-4">
      <div>
        <h2 className="font-semibold">{t('shop.title')}</h2>
        <p className="text-xs text-muted">{t('shop.compareHelp', { count: toBuyCount })}</p>
      </div>
      <ShoppingOptionsForm
        maxStores={maxStores}
        visitCost={visitCost}
        isPlanning={plans.isFetching}
        onMaxStoresChange={setMaxStores}
        onVisitCostChange={setVisitCost}
        onRun={run}
      />
      <p className="text-xs text-muted">{t('shop.visitCostHelp')}</p>
      {plans.isFetching ? <Spinner /> : null}
      <ErrorAlert error={plans.error} />
      {plans.data && !plans.isFetching ? <ShoppingResult result={plans.data} /> : null}
    </section>
  );
}
