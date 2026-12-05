import { formatCents } from '@/shared/format/format-money';
import { useT } from '@/shared/i18n/use-i18n';
import { chainName } from '@mangia/contracts/chains';
import type { StorePlan } from '@mangia/contracts/plan';

type Props = { store: StorePlan['stores'][number] };

/** What to buy at one store; an alternative bought because the store lacks the preferred product says so. */
export function PlanStore({ store }: Props) {
  const t = useT();
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold">
        <span>{chainName(store.chain)}</span>
        <span className="num">{formatCents(store.subtotalCents)}</span>
      </div>
      <ul className="space-y-0.5 text-sm">
        {store.items.map((item) => (
          <li key={item.ingredientId}>
            <div className="flex justify-between gap-2">
              <span className="truncate" title={item.productLabel ?? undefined}>
                {item.name}
              </span>
              <span className="num text-muted">{formatCents(item.cents)}</span>
            </div>
            {item.preferredLabel ? (
              <p className="text-xs text-muted">
                <span className="font-semibold text-ink">{item.productLabel}</span> ·{' '}
                {t('shop.alternativeFor', { preferred: item.preferredLabel })}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
