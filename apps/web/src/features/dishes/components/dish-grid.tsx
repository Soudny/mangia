import type { DishListItem } from '@mangia/contracts/dishes';
import { DishCard } from './dish-card';

type Props = { dishes: DishListItem[] };

export function DishGrid({ dishes }: Props) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {dishes.map((dish) => (
        <li key={dish.id}>
          <DishCard dish={dish} />
        </li>
      ))}
    </ul>
  );
}
