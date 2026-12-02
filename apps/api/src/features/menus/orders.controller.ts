import { Body, Controller, Get, HttpCode, Param, Patch, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import { ListOrdersQuery, SetOrderStatusCommand } from '@mangia/contracts/menus';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { SetOrderStatus } from './commands/set-order-status/set-order-status.handler.js';
import { CountNewOrders } from './queries/count-new-orders/count-new-orders.handler.js';
import { ListOrders } from './queries/list-orders/list-orders.handler.js';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  list(@UserId() userId: string, @Query(parse(ListOrdersQuery)) query: ListOrdersQuery) {
    return this.queryBus.execute(new ListOrders(userId, query));
  }

  @Get('count')
  countNew(@UserId() userId: string) {
    return this.queryBus.execute(new CountNewOrders(userId));
  }

  @Patch(':id')
  @HttpCode(204)
  setStatus(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(SetOrderStatusCommand)) body: SetOrderStatusCommand,
  ) {
    return this.commandBus.execute(new SetOrderStatus(userId, id, body.status));
  }
}
