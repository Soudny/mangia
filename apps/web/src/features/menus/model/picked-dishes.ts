import type { MenuDish, PublicMenu } from '@mangia/contracts/menus';

export function pickedDishes(menu: PublicMenu, picked: readonly number[]): MenuDish[] {
  const byId = new Map(menu.dishes.map((dish) => [dish.id, dish]));
  return picked.map((id) => byId.get(id)).filter((dish): dish is MenuDish => dish !== undefined);
}
