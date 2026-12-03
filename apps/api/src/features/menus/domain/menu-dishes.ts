import { ValidationError } from '../../../shared/errors/app-error.js';

export type FoundDish = { id: number; kind: string };
export type MenuItemRow = { menuId: number; dishId: number; position: number };

export function assertDishesCanGoOnMenu(dishIds: readonly number[], found: readonly FoundDish[]): void {
  if (found.length !== dishIds.length) throw new ValidationError('unknown_reference', 'Unknown dish');
  if (found.some((dish) => dish.kind !== 'dish')) {
    throw new ValidationError('only_dishes_on_menus', 'Only dishes can go on menus, not components');
  }
}

export const menuItemRows = (menuId: number, dishIds: readonly number[]): MenuItemRow[] =>
  dishIds.map((dishId, position) => ({ menuId, dishId, position }));
