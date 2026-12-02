import type { SaveMenuLayoutCommand } from '@mangia/contracts/menus';
import { ValidationError } from '../../../shared/errors/app-error.js';

export type FoundDish = { id: number; kind: string };
export type MenuItemRow = { menuId: number; sectionId: number | null; dishId: number; position: number };

export const layoutDishIds = (layout: SaveMenuLayoutCommand): number[] => [
  ...layout.unsectioned,
  ...layout.sections.flatMap((section) => section.dishIds),
];

export function assertDishesCanGoOnMenu(dishIds: readonly number[], found: readonly FoundDish[]): void {
  if (found.length !== dishIds.length) throw new ValidationError('unknown_reference', 'Unknown dish');
  if (found.some((dish) => dish.kind !== 'dish')) {
    throw new ValidationError('only_dishes_on_menus', 'Only dishes can go on menus, not components');
  }
}

export function keptSectionIds(existingIds: readonly number[], layout: SaveMenuLayoutCommand): Set<number> {
  const existing = new Set(existingIds);
  return new Set(layout.sections.map((section) => section.id).filter((id): id is number => id !== undefined && existing.has(id)));
}

export function menuItemRows(menuId: number, sectionIds: readonly number[], layout: SaveMenuLayoutCommand): MenuItemRow[] {
  const sectioned = layout.sections.flatMap((section, index) =>
    section.dishIds.map((dishId, position) => ({ menuId, sectionId: sectionIds[index] ?? null, dishId, position })),
  );
  const unsectioned = layout.unsectioned.map((dishId, position) => ({ menuId, sectionId: null, dishId, position }));
  return [...sectioned, ...unsectioned];
}
