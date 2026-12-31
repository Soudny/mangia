import { formatCents } from '@/shared/format/format-money';
import { useT } from '@/shared/i18n/use-i18n';
import { chainName } from '@mangia/contracts/chains';
import { groupByCategory } from '@mangia/contracts/ingredients';
import type { StorePlan } from '@mangia/contracts/plan';
import { PlanStoreItem } from './plan-store-item';

type Props = { store: StorePlan['stores'][number] };

/** What to buy at one store, by where in it the items are found. */
export function PlanStore({ store }: Props) {
  const t = useT();
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold">
        <span>{chainName(store.chain)}</span>
        <span className="num">{formatCents(store.subtotalCents)}</span>
      </div>
      <div className="space-y-2">
        {groupByCategory(store.items).map((group) => (
          <div key={group.category ?? 'unsorted'}>
            <h4 className="text-xs font-semibold text-muted">{t(`categories.${group.category ?? 'unsorted'}`)}</h4>
            <ul className="space-y-0.5 text-sm">
              {group.items.map((item) => (
                <PlanStoreItem key={item.ingredientId} item={item} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
