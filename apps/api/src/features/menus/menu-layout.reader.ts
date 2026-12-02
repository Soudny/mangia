import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import type { MenuDetails, MenuDish } from '@mangia/contracts/menus';
import { DB, type Db } from '../../shared/db/db.module.js';
import { dishes, menuItems, menuSections } from '../../shared/db/schema.js';

export type MenuLayout = Pick<MenuDetails, 'sections' | 'unsectioned'>;

type ItemRow = MenuDish & { sectionId: number | null };

const toDish = ({ id, name, description }: ItemRow): MenuDish => ({ id, name, description });

@Injectable()
export class MenuLayoutReader {
  constructor(@Inject(DB) private readonly db: Db) {}

  async read(menuId: number): Promise<MenuLayout> {
    const [sections, items] = await Promise.all([
      this.db
        .select({ id: menuSections.id, name: menuSections.name })
        .from(menuSections)
        .where(eq(menuSections.menuId, menuId))
        .orderBy(asc(menuSections.position)),
      this.db
        .select({ sectionId: menuItems.sectionId, id: dishes.id, name: dishes.name, description: dishes.description })
        .from(menuItems)
        .innerJoin(dishes, eq(dishes.id, menuItems.dishId))
        .where(eq(menuItems.menuId, menuId))
        .orderBy(asc(menuItems.position)),
    ]);
    return {
      sections: sections.map((section) => ({ ...section, dishes: items.filter((item) => item.sectionId === section.id).map(toDish) })),
      unsectioned: items.filter((item) => item.sectionId === null).map(toDish),
    };
  }
}
