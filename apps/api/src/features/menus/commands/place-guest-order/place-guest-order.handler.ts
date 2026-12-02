import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { PlaceGuestOrderCommand } from '@mangia/contracts/menus';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { TooManyRequestsError } from '../../../../shared/errors/app-error.js';
import { orderedDishes } from '../../domain/guest-order.js';
import { OrderThrottle } from '../../order-throttle.js';
import { OrdersRepository } from '../../orders.repository.js';

export class PlaceGuestOrder extends Command<void> {
  constructor(
    readonly slug: string,
    readonly ip: string,
    readonly order: PlaceGuestOrderCommand,
  ) {
    super();
  }
}

@CommandHandler(PlaceGuestOrder)
export class PlaceGuestOrderHandler implements ICommandHandler<PlaceGuestOrder, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly orders: OrdersRepository,
    private readonly throttle: OrderThrottle,
  ) {}

  async execute({ slug, ip, order }: PlaceGuestOrder): Promise<void> {
    const menuId = await this.orders.publicMenuId(slug);
    if (!this.throttle.hit(ip)) throw new TooManyRequestsError('too_many_orders', 'Too many orders. Please wait a few minutes.');
    const items = orderedDishes(order.dishIds, await this.orders.dishesOnMenu(menuId, order.dishIds));
    await this.db.transaction(async (tx) => {
      const orderId = await this.orders.insert(tx, { menuId, guestName: order.guestName, note: order.note });
      await this.orders.insertItems(tx, orderId, items);
    });
  }
}
