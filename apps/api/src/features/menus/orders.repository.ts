import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import type { OrderStatus } from '@mangia/contracts/menus';
import { DB, type Db, type DbExecutor } from '../../shared/db/db.module.js';
import { dishes, guestOrderItems, guestOrders, menuItems, menus } from '../../shared/db/schema.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import type { OrderedDish } from './domain/guest-order.js';

export type NewGuestOrder = { menuId: number; guestName: string; note: string | null };

@Injectable()
export class OrdersRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async publicMenuId(slug: string): Promise<number> {
    const [menu] = await this.db
      .select({ id: menus.id })
      .from(menus)
      .where(and(eq(menus.publicSlug, slug), eq(menus.isPublic, true)));
    if (!menu) throw new NotFoundError('Menu');
    return menu.id;
  }

  dishesOnMenu(menuId: number, dishIds: readonly number[]): Promise<{ id: number; name: string }[]> {
    return this.db
      .select({ id: dishes.id, name: dishes.name })
      .from(menuItems)
      .innerJoin(dishes, eq(dishes.id, menuItems.dishId))
      .where(and(eq(menuItems.menuId, menuId), inArray(menuItems.dishId, [...dishIds])));
  }

  async insert(executor: DbExecutor, order: NewGuestOrder): Promise<number> {
    const [row] = await executor.insert(guestOrders).values(order).returning({ id: guestOrders.id });
    if (!row) throw new Error('Inserting a guest order returned no row');
    return row.id;
  }

  async insertItems(executor: DbExecutor, orderId: number, items: readonly OrderedDish[]): Promise<void> {
    await executor
      .insert(guestOrderItems)
      .values(items.map((item) => ({ orderId, ...item })))
      .execute();
  }

  async assertOwned(userId: string, orderId: number): Promise<void> {
    const [owned] = await this.db
      .select({ id: guestOrders.id })
      .from(guestOrders)
      .innerJoin(menus, eq(menus.id, guestOrders.menuId))
      .where(and(eq(guestOrders.id, orderId), eq(menus.userId, userId)));
    if (!owned) throw new NotFoundError('Order');
  }

  async setStatus(orderId: number, status: OrderStatus): Promise<void> {
    await this.db.update(guestOrders).set({ status }).where(eq(guestOrders.id, orderId));
  }
}
