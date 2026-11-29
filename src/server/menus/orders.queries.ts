import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, count, desc, eq, inArray } from 'drizzle-orm';
import type { GuestOrder, OrderStatus } from '../../shared/menus.js';
import { DB, type Db } from '../db/db.module.js';
import { guestOrderItems, guestOrders, menus } from '../db/schema.js';

export class ListOrdersQuery extends Query<GuestOrder[]> {
  constructor(
    readonly userId: string,
    readonly status?: OrderStatus,
  ) {
    super();
  }
}

@QueryHandler(ListOrdersQuery)
export class ListOrdersHandler implements IQueryHandler<ListOrdersQuery, GuestOrder[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, status }: ListOrdersQuery): Promise<GuestOrder[]> {
    const orders = await this.db
      .select({ order: guestOrders, menuName: menus.name })
      .from(guestOrders)
      .innerJoin(menus, eq(menus.id, guestOrders.menuId))
      .where(status ? and(eq(menus.userId, userId), eq(guestOrders.status, status)) : eq(menus.userId, userId))
      .orderBy(desc(guestOrders.createdAt))
      .limit(200);
    const ids = orders.map((o) => o.order.id);
    const items = ids.length
      ? await this.db.select().from(guestOrderItems).where(inArray(guestOrderItems.orderId, ids)).orderBy(asc(guestOrderItems.id))
      : [];
    return orders.map(({ order, menuName }) => ({
      id: order.id,
      menuId: order.menuId,
      menuName,
      guestName: order.guestName,
      note: order.note,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      items: items.filter((i) => i.orderId === order.id).map((i) => ({ dishId: i.dishId, dishName: i.dishName })),
    }));
  }
}

export class CountNewOrdersQuery extends Query<{ new: number }> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(CountNewOrdersQuery)
export class CountNewOrdersHandler implements IQueryHandler<CountNewOrdersQuery, { new: number }> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId }: CountNewOrdersQuery) {
    const [row] = await this.db
      .select({ n: count() })
      .from(guestOrders)
      .innerJoin(menus, eq(menus.id, guestOrders.menuId))
      .where(and(eq(menus.userId, userId), eq(guestOrders.status, 'new')));
    return { new: row?.n ?? 0 };
  }
}
