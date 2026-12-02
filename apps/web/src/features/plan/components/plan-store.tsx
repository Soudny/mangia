import { formatCents } from '@/shared/format/format-money';
import { chainName } from '@mangia/contracts/chains';
import type { ShoppingPlan } from '@mangia/contracts/plan';

type Props = { store: ShoppingPlan['stores'][number] };

export function PlanStore({ store }: Props) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold">
        <span>{chainName(store.chain)}</span>
        <span className="num">{formatCents(store.subtotalCents)}</span>
      </div>
      <ul className="space-y-0.5 text-sm">
        {store.items.map((item) => (
          <li key={item.ingredientId} className="flex justify-between gap-2">
            <span className="truncate" title={item.productLabel ?? undefined}>
              {item.name}
            </span>
            <span className="num text-muted">{formatCents(item.cents)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
