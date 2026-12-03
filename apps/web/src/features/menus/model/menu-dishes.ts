import { groupByCourse, type Course } from '@mangia/contracts/cookbook';
import type { DishListItem } from '@mangia/contracts/dishes';
import type { MenuDish } from '@mangia/contracts/menus';

/** A dish on the menu being edited: enough to show it and to group it by course. */
export type MenuEntry = { id: number; name: string; course: Course | null };

export type CourseGroup = { course: Course | null; items: MenuEntry[] };

/** The menu's dishes grouped by course, each group in menu order. A dish's current course wins over the saved one. */
export function menuGroups(dishIds: readonly number[], saved: readonly MenuDish[], dishes: readonly DishListItem[]): CourseGroup[] {
  const known = new Map<number, MenuEntry>([...saved, ...dishes].map(({ id, name, course }) => [id, { id, name, course }]));
  return groupByCourse(dishIds.map((id) => known.get(id) ?? { id, name: '…', course: null }));
}

export const dishesNotOnMenu = (dishIds: readonly number[], dishes: readonly DishListItem[]): DishListItem[] =>
  dishes.filter((dish) => !dishIds.includes(dish.id));

export const addDish = (dishIds: readonly number[], id: number): number[] => (dishIds.includes(id) ? [...dishIds] : [...dishIds, id]);

export const removeDish = (dishIds: readonly number[], id: number): number[] => dishIds.filter((other) => other !== id);

/** Swaps a dish with its neighbour of the same course, up (-1) or down (1). Other courses keep their places. */
export function moveWithinCourse(dishIds: readonly number[], groups: readonly CourseGroup[], id: number, by: -1 | 1): number[] {
  const group = groups.find((candidate) => candidate.items.some((item) => item.id === id));
  const items = group?.items ?? [];
  const neighbour = items[items.findIndex((item) => item.id === id) + by];
  if (!neighbour) return [...dishIds];
  return dishIds.map((other) => {
    if (other === id) return neighbour.id;
    return other === neighbour.id ? id : other;
  });
}
