import { useState } from 'react';
import type { GuestOrder, OrderStatus } from '../../shared/menus';
import { useOrderMutations, useOrders } from '../features/menus/api';
import { useT, type MessageKey } from '../i18n/i18n';
import { formatDateTime } from '../lib/format';
import { Alert, EmptyState, PageHeader, Spinner } from '../ui/Field';

const FILTERS: { status?: OrderStatus; label: MessageKey }[] = [
  { status: 'new', label: 'orders.statusNew' },
  { status: 'seen', label: 'orders.statusSeen' },
  { status: 'done', label: 'orders.statusDone' },
  { label: 'orders.all' },
];

const statusLabel: Record<OrderStatus, MessageKey> = { new: 'orders.statusNew', seen: 'orders.statusSeen', done: 'orders.statusDone' };

export function OrdersPage() {
  const t = useT();
  const [filter, setFilter] = useState<OrderStatus | undefined>('new');
  const orders = useOrders(filter);

  return (
    <div className="max-w-3xl">
      <PageHeader title={t('orders.title')} />
      <div className="mb-4 inline-flex rounded-lg border border-line bg-surface p-1" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            role="tab"
            aria-selected={filter === f.status}
            className={`rounded-md px-3 py-1.5 text-sm ${filter === f.status ? 'bg-accent text-accent-ink' : 'text-ink-soft hover:text-ink'}`}
            onClick={() => setFilter(f.status)}
          >
            {t(f.label)}
          </button>
        ))}
      </div>
      {orders.isPending ? (
        <Spinner />
      ) : orders.isError ? (
        <Alert>{t('common.somethingWrong')}</Alert>
      ) : orders.data.length === 0 ? (
        <EmptyState>{t('orders.empty')}</EmptyState>
      ) : (
        <ul className="space-y-3">
          {orders.data.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({ order: o }: { order: GuestOrder }) {
  const t = useT();
  const { setStatus } = useOrderMutations();
  const set = (status: OrderStatus) => setStatus.mutate({ id: o.id, status });
  return (
    <li className={`card p-4 ${o.status === 'new' ? 'border-l-4 border-l-tag' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-lg font-semibold">{o.guestName}</div>
          <div className="text-sm text-ink-soft">
            <span className="num">{formatDateTime(o.createdAt)}</span> · {t('orders.from', { menu: o.menuName })}
          </div>
        </div>
        <span className="chip">{t(statusLabel[o.status])}</span>
      </div>
      <ul className="mt-3 space-y-1">
        {o.items.map((i, idx) => (
          <li key={idx} className="flex items-baseline gap-2">
            <span className="text-accent">•</span>
            <span>{i.dishName}</span>
            {i.dishId === null && <span className="text-xs text-ink-soft">({t('orders.deletedDish')})</span>}
          </li>
        ))}
      </ul>
      {o.note && <p className="mt-3 rounded-lg bg-surface-2 px-3 py-2 text-sm">“{o.note}”</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {o.status === 'new' && (
          <button type="button" className="btn-secondary" onClick={() => set('seen')}>
            {t('orders.markSeen')}
          </button>
        )}
        {o.status !== 'done' && (
          <button type="button" className="btn-primary" onClick={() => set('done')}>
            {t('orders.markDone')}
          </button>
        )}
        {o.status !== 'new' && (
          <button type="button" className="btn-ghost" onClick={() => set('new')}>
            {t('orders.reopen')}
          </button>
        )}
      </div>
    </li>
  );
}
