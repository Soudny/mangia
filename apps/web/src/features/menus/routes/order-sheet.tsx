import { useT } from '@/shared/i18n/use-i18n';
import type { MenuDish } from '@mangia/contracts/menus';
import { OrderSheetForm } from '../components/order-sheet-form';
import { useGuestOrderForm } from '../hooks/use-guest-order-form';

type Props = {
  slug: string;
  dishes: MenuDish[];
  onRemove: (dishId: number) => void;
  onClose: () => void;
  onSent: (guestName: string) => void;
};

export function OrderSheet({ slug, dishes, onRemove, onClose, onSent }: Props) {
  const t = useT();
  const form = useGuestOrderForm({ slug, dishIds: dishes.map((dish) => dish.id), onSent });
  return (
    <OrderSheetForm
      dishes={dishes}
      register={form.register}
      error={form.errorKey ? t(form.errorKey) : null}
      isSending={form.isSending}
      onSubmit={(event) => {
        void form.submit(event);
      }}
      onRemove={onRemove}
      onClose={onClose}
    />
  );
}
