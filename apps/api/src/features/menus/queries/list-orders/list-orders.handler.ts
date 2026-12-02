import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import type { GuestOrderListItem, ListOrdersQuery } from '@mangia/contracts/menus';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { guestOrderItems, guestOrders, menus } from '../../../../shared/db/schema.js';

export class ListOrders extends Query<GuestOrderListItem[]> {
  constructor(
    readonly userId: string,
    readonly filter: ListOrdersQuery,
  ) {
    super();
  }
}

const MAX_ORDERS = 200;

@QueryHandler(ListOrders)
export class ListOrdersHandler implements IQueryHandler<ListOrders, GuestOrderListItem[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, filter }: ListOrders): Promise<GuestOrderListItem[]> {
    const orders = await this.orders(userId, filter);
    const items = await this.items(orders.map(({ order }) => order.id));
    return orders.map(({ order, menuName }) => ({
      id: order.id,
      menuId: order.menuId,
      menuName,
      guestName: order.guestName,
      note: order.note,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      items: items.filter((item) => item.orderId === order.id).map(({ dishId, dishName }) => ({ dishId, dishName })),
    }));
  }

  private orders(userId: string, { status }: ListOrdersQuery) {
    const ownedByUser = eq(menus.userId, userId);
    return this.db
      .select({ order: guestOrders, menuName: menus.name })
      .from(guestOrders)
      .innerJoin(menus, eq(menus.id, guestOrders.menuId))
      .where(status ? and(ownedByUser, eq(guestOrders.status, status)) : ownedByUser)
      .orderBy(desc(guestOrders.createdAt))
      .limit(MAX_ORDERS);
  }

  private async items(orderIds: number[]) {
    if (orderIds.length === 0) return [];
    return this.db.select().from(guestOrderItems).where(inArray(guestOrderItems.orderId, orderIds)).orderBy(asc(guestOrderItems.id));
  }
}
