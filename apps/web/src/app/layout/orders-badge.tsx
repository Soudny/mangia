import { useNewOrderCount } from '@/features/menus';

export function OrdersBadge() {
  const count = useNewOrderCount();
  const newOrders = count.data?.new ?? 0;
  if (newOrders === 0) return null;
  return <span className="num rounded-full bg-basil px-1.5 text-xs leading-5 font-semibold text-on-basil">{newOrders}</span>;
}
