import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, count, eq } from 'drizzle-orm';
import type { NewOrderCount } from '@mangia/contracts/menus';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { guestOrders, menus } from '../../../../shared/db/schema.js';

export class CountNewOrders extends Query<NewOrderCount> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(CountNewOrders)
export class CountNewOrdersHandler implements IQueryHandler<CountNewOrders, NewOrderCount> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId }: CountNewOrders): Promise<NewOrderCount> {
    const [row] = await this.db
      .select({ count: count() })
      .from(guestOrders)
      .innerJoin(menus, eq(menus.id, guestOrders.menuId))
      .where(and(eq(menus.userId, userId), eq(guestOrders.status, 'new')));
    return { new: row?.count ?? 0 };
  }
}
