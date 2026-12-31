import { formatCents } from '@/shared/format/format-money';
import { useT } from '@/shared/i18n/use-i18n';
import type { PlanItem } from '@mangia/contracts/plan';

type Props = { item: PlanItem };

/**
 * An item bought at a store. An alternative bought instead of the preferred product says why: the store lacks it, or
 * the cook said to avoid it in a dish of the plan; a product to avoid bought for want of another warns of it.
 */
export function PlanStoreItem({ item }: Props) {
  const t = useT();
  return (
    <li>
      <div className="flex justify-between gap-2">
        <span className="truncate" title={item.productLabel ?? undefined}>
          {item.name}
        </span>
        <span className="num text-muted">{formatCents(item.cents)}</span>
      </div>
      {item.preferredLabel ? (
        <p className="text-xs text-muted">
          <span className="font-semibold text-ink">{item.productLabel}</span> ·{' '}
          {t(item.swapReason === 'avoided' ? 'shop.avoidedSwap' : 'shop.alternativeFor', { preferred: item.preferredLabel })}
        </p>
      ) : null}
      {item.avoidFor.length > 0 ? (
        <p className="text-xs text-danger">⚠ {t('shop.boughtAvoided', { dishes: item.avoidFor.join(', ') })}</p>
      ) : null}
    </li>
  );
}
