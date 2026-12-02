import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Spinner } from '@/shared/ui/spinner';
import { ShoppingOptionsForm } from '../components/shopping-options-form';
import { ShoppingResult } from '../components/shopping-result';
import { useShoppingOptions } from '../hooks/use-shopping-options';

type Props = { dishIds: readonly number[] };

export function ShoppingPanel({ dishIds }: Props) {
  const t = useT();
  const { maxStores, setMaxStores, visitCost, setVisitCost, run, plan } = useShoppingOptions(dishIds);
  return (
    <section className="card space-y-4 p-4">
      <h2 className="font-semibold">{t('shop.title')}</h2>
      {dishIds.length === 0 ? (
        <p className="text-sm text-muted">{t('shop.pickDishes')}</p>
      ) : (
        <>
          <ShoppingOptionsForm
            maxStores={maxStores}
            visitCost={visitCost}
            isPlanning={plan.isFetching}
            onMaxStoresChange={setMaxStores}
            onVisitCostChange={setVisitCost}
            onRun={run}
          />
          <p className="text-xs text-muted">{t('shop.visitCostHelp')}</p>
          {plan.isFetching ? <Spinner /> : null}
          <ErrorAlert error={plan.error} />
          {plan.data ? <ShoppingResult result={plan.data} /> : null}
        </>
      )}
    </section>
  );
}
