import { useT } from '@/shared/i18n/use-i18n';
import type { DishListItem } from '@mangia/contracts/dishes';

type Props = { dishes: DishListItem[]; onAdd: (dishId: number) => void };

export function AddDishSelect({ dishes, onAdd }: Props) {
  const t = useT();
  if (dishes.length === 0) return null;
  return (
    <select
      className="input text-sm text-muted"
      value=""
      aria-label={t('menus.addDish')}
      onChange={(event) => {
        if (event.target.value) onAdd(Number(event.target.value));
      }}
    >
      <option value="">+ {t('menus.addDish')}</option>
      {dishes.map((dish) => (
        <option key={dish.id} value={dish.id}>
          {dish.name}
        </option>
      ))}
    </select>
  );
}
