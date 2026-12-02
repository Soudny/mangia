import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, count, eq, sql } from 'drizzle-orm';
import type { MenuListItem } from '@mangia/contracts/menus';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { guestOrders, menuItems, menus } from '../../../../shared/db/schema.js';

export class ListMenus extends Query<MenuListItem[]> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(ListMenus)
export class ListMenusHandler implements IQueryHandler<ListMenus, MenuListItem[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId }: ListMenus): Promise<MenuListItem[]> {
    const [rows, dishCounts, orderCounts] = await Promise.all([this.menus(userId), this.dishCounts(userId), this.newOrderCounts(userId)]);
    const dishCount = new Map(dishCounts.map((row) => [row.menuId, row.count]));
    const newOrderCount = new Map(orderCounts.map((row) => [row.menuId, row.count]));
    return rows.map((menu) => ({ ...menu, dishCount: dishCount.get(menu.id) ?? 0, newOrderCount: newOrderCount.get(menu.id) ?? 0 }));
  }

  private menus(userId: string) {
    return this.db
      .select({ id: menus.id, name: menus.name, description: menus.description, isPublic: menus.isPublic, publicSlug: menus.publicSlug })
      .from(menus)
      .where(eq(menus.userId, userId))
      .orderBy(asc(sql`lower(${menus.name})`));
  }

  private dishCounts(userId: string) {
    return this.db
      .select({ menuId: menuItems.menuId, count: count() })
      .from(menuItems)
      .innerJoin(menus, eq(menus.id, menuItems.menuId))
      .where(eq(menus.userId, userId))
      .groupBy(menuItems.menuId);
  }

  private newOrderCounts(userId: string) {
    return this.db
      .select({ menuId: guestOrders.menuId, count: count() })
      .from(guestOrders)
      .innerJoin(menus, eq(menus.id, guestOrders.menuId))
      .where(and(eq(menus.userId, userId), eq(guestOrders.status, 'new')))
      .groupBy(guestOrders.menuId);
  }
}
