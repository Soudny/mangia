import { formatCents } from '@/shared/format/format-money';
import { useT } from '@/shared/i18n/use-i18n';
import { chainName } from '@mangia/contracts/chains';
import type { ShoppingPlan } from '@mangia/contracts/plan';
import { joinNames } from '../model/shopping-result-view';
import { PlanStore } from './plan-store';

type Props = { plan: ShoppingPlan; isCheapest: boolean };

export function PlanCard({ plan, isCheapest }: Props) {
  const t = useT();
  return (
    <div className="rounded-md border border-line p-3">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <div className="font-semibold">
          {plan.chains.map(chainName).join(' + ')}
          {plan.isSingleStore ? <span className="ml-2 chip">{t('shop.bestSingle')}</span> : null}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-sm text-muted">{t('shop.total')}</span>
          {isCheapest ? (
            <span className="price-tag text-lg" title={t('shop.cheapest')}>
              {formatCents(plan.totalCents)}
            </span>
          ) : (
            <span className="num text-lg font-semibold">{formatCents(plan.totalCents)}</span>
          )}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {plan.stores.map((store) => (
          <PlanStore key={store.chain} store={store} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 text-xs text-muted">
        <span>{t('shop.items', { amount: formatCents(plan.itemsCents) })}</span>
        {plan.visitCents > 0 ? <span>{t('shop.visits', { amount: formatCents(plan.visitCents) })}</span> : null}
      </div>
      {plan.uncovered.length > 0 ? (
        <p className="mt-2 text-sm text-danger">{t('shop.uncovered', { items: joinNames(plan.uncovered) })}</p>
      ) : null}
    </div>
  );
}
