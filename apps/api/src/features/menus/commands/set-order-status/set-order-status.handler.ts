import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { OrderStatus } from '@mangia/contracts/menus';
import { OrdersRepository } from '../../orders.repository.js';

export class SetOrderStatus extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly status: OrderStatus,
  ) {
    super();
  }
}

@CommandHandler(SetOrderStatus)
export class SetOrderStatusHandler implements ICommandHandler<SetOrderStatus, void> {
  constructor(private readonly orders: OrdersRepository) {}

  async execute({ userId, id, status }: SetOrderStatus): Promise<void> {
    await this.orders.assertOwned(userId, id);
    await this.orders.setStatus(id, status);
  }
}
