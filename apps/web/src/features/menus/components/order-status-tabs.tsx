import { useT } from '@/shared/i18n/use-i18n';
import type { OrderStatus } from '@mangia/contracts/menus';
import { ORDER_FILTERS } from '../model/order-statuses';

type Props = { selected: OrderStatus | undefined; onSelect: (status: OrderStatus | undefined) => void };

export function OrderStatusTabs({ selected, onSelect }: Props) {
  const t = useT();
  return (
    <div className="mb-4 inline-flex rounded-md border border-line bg-surface p-1" role="tablist">
      {ORDER_FILTERS.map((filter) => (
        <button
          key={filter.label}
          type="button"
          role="tab"
          aria-selected={selected === filter.status}
          className={`rounded-md px-3 py-1.5 text-sm ${selected === filter.status ? 'bg-basil text-on-basil' : 'text-muted hover:text-ink'}`}
          onClick={() => {
            onSelect(filter.status);
          }}
        >
          {t(filter.label)}
        </button>
      ))}
    </div>
  );
}
