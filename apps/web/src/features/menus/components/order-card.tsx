import { formatDateTime } from '@/shared/format/format-date';
import { useT } from '@/shared/i18n/use-i18n';
import type { GuestOrderListItem, OrderStatus } from '@mangia/contracts/menus';
import { orderActions, STATUS_LABELS } from '../model/order-statuses';

type Props = { order: GuestOrderListItem; onSetStatus: (status: OrderStatus) => void };

export function OrderCard({ order, onSetStatus }: Props) {
  const t = useT();
  return (
    <li className={`card p-4 ${order.status === 'new' ? 'border-l-4 border-l-tag' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-lg font-semibold">{order.guestName}</div>
          <div className="text-sm text-muted">
            <span className="num">{formatDateTime(order.createdAt)}</span> · {t('orders.from', { menu: order.menuName })}
          </div>
        </div>
        <span className="chip">{t(STATUS_LABELS[order.status])}</span>
      </div>
      <ul className="mt-3 space-y-1">
        {order.items.map((item) => (
          <li key={`${String(item.dishId)}-${item.dishName}`} className="flex items-baseline gap-2">
            <span className="text-basil">•</span>
            <span>{item.dishName}</span>
            {item.dishId === null ? <span className="text-xs text-muted">({t('orders.deletedDish')})</span> : null}
          </li>
        ))}
      </ul>
      {order.note ? <p className="mt-3 rounded-md bg-paper px-3 py-2 text-sm">“{order.note}”</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {orderActions(order.status).map((action) => (
          <button
            key={action.status}
            type="button"
            className={action.className}
            onClick={() => {
              onSetStatus(action.status);
            }}
          >
            {t(action.label)}
          </button>
        ))}
      </div>
    </li>
  );
}
