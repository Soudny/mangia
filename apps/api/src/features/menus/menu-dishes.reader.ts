import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import type { MenuDish } from '@mangia/contracts/menus';
import { DB, type Db } from '../../shared/db/db.module.js';
import { dishes, menuItems } from '../../shared/db/schema.js';

/** Reads the dishes on a menu in the cook's order, with their course to group them by. */
@Injectable()
export class MenuDishesReader {
  constructor(@Inject(DB) private readonly db: Db) {}

  read(menuId: number): Promise<MenuDish[]> {
    return this.db
      .select({ id: dishes.id, name: dishes.name, description: dishes.description, course: dishes.course, imageId: dishes.imageId })
      .from(menuItems)
      .innerJoin(dishes, eq(dishes.id, menuItems.dishId))
      .where(eq(menuItems.menuId, menuId))
      .orderBy(asc(menuItems.position));
  }
}
