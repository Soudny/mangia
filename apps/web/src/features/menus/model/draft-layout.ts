import type { DishListItem } from '@mangia/contracts/dishes';
import type { MenuDetails, SaveMenuLayoutCommand } from '@mangia/contracts/menus';

export type DraftSection = { key: string; id?: number; name: string; dishIds: number[] };
export type DraftLayout = { sections: DraftSection[]; unsectioned: number[] };

export const UNSECTIONED = -1;

const UNNAMED_SECTION = '—';

export const toDraftLayout = (menu: MenuDetails): DraftLayout => ({
  sections: menu.sections.map((section) => ({
    key: `section-${String(section.id)}`,
    id: section.id,
    name: section.name,
    dishIds: section.dishes.map((dish) => dish.id),
  })),
  unsectioned: menu.unsectioned.map((dish) => dish.id),
});

export const toSaveLayoutCommand = (layout: DraftLayout): SaveMenuLayoutCommand => ({
  sections: layout.sections.map((section) => ({ id: section.id, name: section.name.trim() || UNNAMED_SECTION, dishIds: section.dishIds })),
  unsectioned: layout.unsectioned,
});

export const sectionLabel = (section: DraftSection): string => section.name || UNNAMED_SECTION;

export function dishesNotOnMenu(layout: DraftLayout, dishes: readonly DishListItem[]): DishListItem[] {
  const used = new Set([...layout.unsectioned, ...layout.sections.flatMap((section) => section.dishIds)]);
  return dishes.filter((dish) => !used.has(dish.id));
}

export type MoveTarget = { bucket: number; label: string };

export function moveTargets(layout: DraftLayout, bucket: number, outsideLabel: string): MoveTarget[] {
  const sections = layout.sections.flatMap((section, index) => (index === bucket ? [] : [{ bucket: index, label: sectionLabel(section) }]));
  return bucket === UNSECTIONED ? sections : [...sections, { bucket: UNSECTIONED, label: outsideLabel }];
}
