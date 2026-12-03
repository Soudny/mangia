import { useState } from 'react';
import type { DishListItem } from '@mangia/contracts/dishes';
import type { MenuDetails } from '@mangia/contracts/menus';
import { useSaveMenuDishes } from '../api/use-save-menu-dishes';
import { useUpdateMenu } from '../api/use-update-menu';
import { addDish, dishesNotOnMenu, menuGroups, moveWithinCourse, removeDish } from '../model/menu-dishes';

export type MenuMeta = { name: string; description: string };

export function useMenuEditor(menu: MenuDetails, dishes: readonly DishListItem[]) {
  const updateMenu = useUpdateMenu();
  const saveDishes = useSaveMenuDishes();
  const [editedDishIds, setEditedDishIds] = useState<number[] | null>(null);
  const [editedMeta, setEditedMeta] = useState<MenuMeta | null>(null);
  const [wasSaved, setWasSaved] = useState(false);
  const dishIds = editedDishIds ?? menu.dishes.map((dish) => dish.id);
  const groups = menuGroups(dishIds, menu.dishes, dishes);
  const meta = editedMeta ?? { name: menu.name, description: menu.description ?? '' };

  const change = (next: number[]) => {
    setEditedDishIds(next);
    setWasSaved(false);
    updateMenu.reset();
    saveDishes.reset();
  };

  const save = () => {
    setWasSaved(false);
    updateMenu.mutate(
      { id: menu.id, changes: { name: meta.name.trim() || menu.name, description: meta.description } },
      {
        onSuccess: () => {
          saveDishes.mutate(
            { id: menu.id, dishes: { dishIds } },
            {
              onSuccess: () => {
                setEditedDishIds(null);
                setEditedMeta(null);
                setWasSaved(true);
              },
            },
          );
        },
      },
    );
  };

  return {
    groups,
    available: dishesNotOnMenu(dishIds, dishes),
    meta,
    add: (id: number) => {
      change(addDish(dishIds, id));
    },
    remove: (id: number) => {
      change(removeDish(dishIds, id));
    },
    move: (id: number, by: -1 | 1) => {
      change(moveWithinCourse(dishIds, groups, id, by));
    },
    changeMeta: setEditedMeta,
    save,
    isDirty: editedDishIds !== null || editedMeta !== null,
    isSaving: updateMenu.isPending || saveDishes.isPending,
    wasSaved,
    error: updateMenu.error ?? saveDishes.error,
  };
}
