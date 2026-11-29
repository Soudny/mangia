import { useState } from 'react';
import { Link } from 'react-router';
import { chainName } from '../../../shared/chains';
import { centsToDecimal, parseCents } from '../../../shared/money';
import { DEFAULT_VISIT_COST_CENTS, type ShoppingPlan, type ShoppingPlanResult } from '../../../shared/plan';
import { useT } from '../../i18n/i18n';
import { errorMessage } from '../../lib/errors';
import { formatCents } from '../../lib/format';
import { Alert, Spinner } from '../../ui/Field';
import { useShoppingPlan } from './api';

export function ShoppingPanel({ dishIds }: { dishIds: number[] }) {
  const t = useT();
  const plan = useShoppingPlan();
  const [maxStores, setMaxStores] = useState(2);
  const [visitCost, setVisitCost] = useState(centsToDecimal(DEFAULT_VISIT_COST_CENTS));

  const run = () =>
    plan.mutate({ dishIds, maxStores, visitCostCents: parseCents(visitCost) ?? DEFAULT_VISIT_COST_CENTS });

  return (
    <section className="card space-y-4 p-4">
      <h2 className="font-semibold">{t('shop.title')}</h2>
      {dishIds.length === 0 ? (
        <p className="text-sm text-ink-soft">{t('shop.pickDishes')}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <span className="label">{t('shop.maxStores')}</span>
              <div className="inline-flex rounded-lg border border-line p-0.5">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`num rounded-md px-3 py-1 text-base ${maxStores === n ? 'bg-accent text-accent-ink' : 'text-ink-soft'}`}
                    onClick={() => setMaxStores(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div title={t('shop.visitCostHelp')}>
              <label className="label" htmlFor="visit-cost">
                {t('shop.visitCost')}
              </label>
              <div className="flex items-center gap-1">
                <input id="visit-cost" className="input num w-20 text-base" inputMode="decimal" value={visitCost} onChange={(e) => setVisitCost(e.target.value)} />
                <span className="text-ink-soft">€</span>
              </div>
            </div>
            <button type="button" className="btn-primary" disabled={plan.isPending} onClick={run}>
              {plan.isPending ? t('shop.planning') : t('shop.plan')}
            </button>
          </div>
          <p className="text-xs text-ink-soft">{t('shop.visitCostHelp')}</p>
          {plan.isPending && <Spinner />}
          {plan.isError && <Alert>{errorMessage(plan.error, t('common.somethingWrong'))}</Alert>}
          {plan.data && <PlanResult result={plan.data} />}
        </>
      )}
    </section>
  );
}

function PlanResult({ result }: { result: ShoppingPlanResult }) {
  const t = useT();
  if (result.toBuy.length === 0) return <Alert kind="success">{t('shop.nothingToBuy')}</Alert>;
  const names = (list: { name: string }[]) => list.map((i) => i.name).join(', ');
  const cheapest = Math.min(...result.plans.map((p) => p.totalCents));
  return (
    <div className="space-y-3">
      {result.note && <Alert kind="info">{t(`shop.${result.note}`)}</Alert>}
      {result.note !== 'notConfigured' && result.note !== 'unavailable' && (
        <p className="text-xs text-ink-soft">{result.usingAllChains ? t('shop.chainsAll') : t('shop.chainsSome', { count: result.chainsUsed.length })}</p>
      )}
      {(result.note === 'notConfigured' || result.note === 'unavailable' || result.plans.length === 0) && (
        <div>
          <h3 className="mb-1 text-sm font-semibold">{t('cook.toBuy')}</h3>
          <p className="text-sm">{names(result.toBuy)}</p>
        </div>
      )}
      {result.plans.length === 0 && !result.note && result.unpriced.length < result.toBuy.length && <p className="text-sm text-ink-soft">{t('shop.noPlans')}</p>}
      {result.plans.map((p) => (
        <PlanCard key={p.chains.join('+') + (p.singleStore ? '-single' : '')} plan={p} isCheapest={p.totalCents === cheapest && p.uncovered.length === result.plans[0]!.uncovered.length} />
      ))}
      {result.unpriced.length > 0 && (
        <p className="text-sm text-ink-soft">
          {t('shop.unpriced', { items: names(result.unpriced) })}{' '}
          <Link to="/ingredients" className="text-accent hover:underline">
            {t('shop.linkThem')}
          </Link>
        </p>
      )}
    </div>
  );
}

function PlanCard({ plan, isCheapest }: { plan: ShoppingPlan; isCheapest: boolean }) {
  const t = useT();
  return (
    <div className="rounded-lg border border-line p-3">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <div className="font-semibold">
          {plan.chains.map(chainName).join(' + ')}
          {plan.singleStore && <span className="ml-2 chip">{t('shop.bestSingle')}</span>}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-sm text-ink-soft">{t('shop.total')}</span>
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
        {plan.stores.map((s) => (
          <div key={s.chain}>
            <div className="mb-1 flex justify-between text-sm font-medium">
              <span>{chainName(s.chain)}</span>
              <span className="num">{formatCents(s.subtotalCents)}</span>
            </div>
            <ul className="space-y-0.5 text-sm">
              {s.items.map((i) => (
                <li key={i.ingredientId} className="flex justify-between gap-2">
                  <span className="truncate" title={i.productLabel ?? undefined}>
                    {i.name}
                  </span>
                  <span className="num text-ink-soft">{formatCents(i.cents)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 text-xs text-ink-soft">
        <span>{t('shop.items', { amount: formatCents(plan.itemsCents) })}</span>
        {plan.visitCents > 0 && <span>{t('shop.visits', { amount: formatCents(plan.visitCents) })}</span>}
      </div>
      {plan.uncovered.length > 0 && (
        <p className="mt-2 text-sm text-danger">{t('shop.uncovered', { items: plan.uncovered.map((u) => u.name).join(', ') })}</p>
      )}
    </div>
  );
}
