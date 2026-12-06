import { useNewOrderCount } from '@/features/menus';

type Props = { isOnIcon?: boolean };

/** How many new orders wait; on a tab's icon, pinned to its top corner. */
export function OrdersBadge({ isOnIcon = false }: Props) {
  const count = useNewOrderCount();
  const newOrders = count.data?.new ?? 0;
  if (newOrders === 0) return null;
  return (
    <span
      className={`num rounded-full bg-basil px-1.5 text-xs leading-5 font-semibold text-on-basil ${isOnIcon ? 'absolute -top-1 right-1 ring-2 ring-surface' : ''}`}
    >
      {newOrders}
    </span>
  );
}
