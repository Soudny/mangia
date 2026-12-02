import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import type { OrderStatus } from '@mangia/contracts/menus';
import { useOrders } from '../api/use-orders';
import { useSetOrderStatus } from '../api/use-set-order-status';
import { OrderCard } from '../components/order-card';
import { OrderStatusTabs } from '../components/order-status-tabs';

export function OrdersPage() {
  const t = useT();
  const [status, setStatus] = useState<OrderStatus | undefined>('new');
  const orders = useOrders(status);
  const setOrderStatus = useSetOrderStatus();
  return (
    <div className="max-w-3xl">
      <PageHeader title={t('orders.title')} />
      <OrderStatusTabs selected={status} onSelect={setStatus} />
      <ErrorAlert error={setOrderStatus.error} />
      <QueryState query={orders}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState>{t('orders.empty')}</EmptyState>
          ) : (
            <ul className="space-y-3">
              {list.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onSetStatus={(next) => {
                    setOrderStatus.mutate({ id: order.id, status: next });
                  }}
                />
              ))}
            </ul>
          )
        }
      </QueryState>
    </div>
  );
}
