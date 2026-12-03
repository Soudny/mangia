import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, count, eq } from 'drizzle-orm';
import type { MenuDetails } from '@mangia/contracts/menus';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { guestOrders, menus } from '../../../../shared/db/schema.js';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { MenuDishesReader } from '../../menu-dishes.reader.js';

export class GetMenu extends Query<MenuDetails> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@QueryHandler(GetMenu)
export class GetMenuHandler implements IQueryHandler<GetMenu, MenuDetails> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly menuDishes: MenuDishesReader,
  ) {}

  async execute({ userId, id }: GetMenu): Promise<MenuDetails> {
    const [menu] = await this.db
      .select({ id: menus.id, name: menus.name, description: menus.description, isPublic: menus.isPublic, publicSlug: menus.publicSlug })
      .from(menus)
      .where(and(eq(menus.id, id), eq(menus.userId, userId)));
    if (!menu) throw new NotFoundError('Menu');
    const [dishes, newOrderCount] = await Promise.all([this.menuDishes.read(id), this.newOrderCount(id)]);
    return { ...menu, dishCount: dishes.length, newOrderCount, dishes };
  }

  private async newOrderCount(menuId: number): Promise<number> {
    const [row] = await this.db
      .select({ count: count() })
      .from(guestOrders)
      .where(and(eq(guestOrders.menuId, menuId), eq(guestOrders.status, 'new')));
    return row?.count ?? 0;
  }
}
