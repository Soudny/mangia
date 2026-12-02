import { ValidationError } from '../../../shared/errors/app-error.js';

export type OrderedDish = { dishId: number; dishName: string };

export function orderedDishes(dishIds: readonly number[], onMenu: readonly { id: number; name: string }[]): OrderedDish[] {
  const names = new Map(onMenu.map((dish) => [dish.id, dish.name]));
  return dishIds.map((dishId) => {
    const dishName = names.get(dishId);
    if (dishName === undefined) throw new ValidationError('dishes_not_on_menu', 'Some dishes are no longer on this menu');
    return { dishId, dishName };
  });
}
