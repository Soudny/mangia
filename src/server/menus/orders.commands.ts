import { BadRequestException, HttpException, HttpStatus, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { and, eq, inArray } from 'drizzle-orm';
import type { GuestOrderInput, OrderStatus } from '../../shared/menus.js';
import { DB, type Db } from '../db/db.module.js';
import { dishes, guestOrderItems, guestOrders, menuItems, menus } from '../db/schema.js';
import { SlidingWindowThrottle } from './throttle.js';

/** Guest orders allowed per IP address: 6 per 10 minutes. */
@Injectable()
export class OrderThrottle extends SlidingWindowThrottle {
  constructor() {
    super(6, 10 * 60 * 1000);
  }
}

export class PlaceGuestOrderCommand extends Command<{ ok: true }> {
  constructor(
    readonly slug: string,
    readonly ip: string,
    readonly input: GuestOrderInput,
  ) {
    super();
  }
}

@CommandHandler(PlaceGuestOrderCommand)
export class PlaceGuestOrderHandler implements ICommandHandler<PlaceGuestOrderCommand, { ok: true }> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly throttle: OrderThrottle,
  ) {}

  async execute({ slug, ip, input }: PlaceGuestOrderCommand) {
    const [menu] = await this.db
      .select({ id: menus.id })
      .from(menus)
      .where(and(eq(menus.publicSlug, slug), eq(menus.isPublic, true)));
    if (!menu) throw new NotFoundException('This menu is not available');
    if (!this.throttle.hit(ip)) {
      throw new HttpException('Too many orders. Please wait a few minutes.', HttpStatus.TOO_MANY_REQUESTS);
    }
    const onMenu = await this.db
      .select({ id: dishes.id, name: dishes.name })
      .from(menuItems)
      .innerJoin(dishes, eq(dishes.id, menuItems.dishId))
      .where(and(eq(menuItems.menuId, menu.id), inArray(menuItems.dishId, input.dishIds)));
    if (onMenu.length !== input.dishIds.length) throw new BadRequestException('Some dishes are no longer on this menu');
    const names = new Map(onMenu.map((d) => [d.id, d.name]));

    await this.db.transaction(async (tx) => {
      const [order] = await tx
        .insert(guestOrders)
        .values({ menuId: menu.id, guestName: input.guestName, note: input.note })
        .returning({ id: guestOrders.id });
      await tx.insert(guestOrderItems).values(input.dishIds.map((dishId) => ({ orderId: order!.id, dishId, dishName: names.get(dishId)! })));
    });
    return { ok: true as const };
  }
}

export class SetOrderStatusCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly orderId: number,
    readonly status: OrderStatus,
  ) {
    super();
  }
}

@CommandHandler(SetOrderStatusCommand)
export class SetOrderStatusHandler implements ICommandHandler<SetOrderStatusCommand, void> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, orderId, status }: SetOrderStatusCommand) {
    const [owned] = await this.db
      .select({ id: guestOrders.id })
      .from(guestOrders)
      .innerJoin(menus, eq(menus.id, guestOrders.menuId))
      .where(and(eq(guestOrders.id, orderId), eq(menus.userId, userId)));
    if (!owned) throw new NotFoundException('Order not found');
    await this.db.update(guestOrders).set({ status }).where(eq(guestOrders.id, orderId));
  }
}
