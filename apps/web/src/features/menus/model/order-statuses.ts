import type { MessageKey } from '@/shared/i18n/translate';
import type { OrderStatus } from '@mangia/contracts/menus';

export type OrderFilter = { status?: OrderStatus; label: MessageKey };

export const ORDER_FILTERS: readonly OrderFilter[] = [
  { status: 'new', label: 'orders.statusNew' },
  { status: 'seen', label: 'orders.statusSeen' },
  { status: 'done', label: 'orders.statusDone' },
  { label: 'orders.all' },
];

export const STATUS_LABELS: Record<OrderStatus, MessageKey> = {
  new: 'orders.statusNew',
  seen: 'orders.statusSeen',
  done: 'orders.statusDone',
};

export type OrderAction = { status: OrderStatus; label: MessageKey; className: string };

const MARK_SEEN: OrderAction = { status: 'seen', label: 'orders.markSeen', className: 'btn-secondary' };
const MARK_DONE: OrderAction = { status: 'done', label: 'orders.markDone', className: 'btn-primary' };
const REOPEN: OrderAction = { status: 'new', label: 'orders.reopen', className: 'btn-ghost' };

export function orderActions(status: OrderStatus): OrderAction[] {
  return [status === 'new' ? MARK_SEEN : null, status === 'done' ? null : MARK_DONE, status === 'new' ? null : REOPEN].filter(
    (action): action is OrderAction => action !== null,
  );
}
