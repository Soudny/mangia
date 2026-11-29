import { Body, Controller, Delete, Get, HttpCode, Module, Param, Patch, Post, Put, Query as QueryParams, Req } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import type { Request } from 'express';
import { idSchema } from '../../shared/cookbook.js';
import {
  guestOrderSchema,
  menuInputSchema,
  menuLayoutSchema,
  menuPatchSchema,
  orderListQuerySchema,
  orderStatusSchema,
  slugSchema,
  type GuestOrderInput,
  type MenuInput,
  type MenuLayout,
  type MenuPatch,
  type OrderStatus,
} from '../../shared/menus.js';
import { Public, UserId } from '../auth/session.js';
import { ZodPipe } from '../common/zod.pipe.js';
import {
  CreateMenuCommand,
  CreateMenuHandler,
  DeleteMenuCommand,
  DeleteMenuHandler,
  RegenerateMenuLinkCommand,
  RegenerateMenuLinkHandler,
  SaveMenuLayoutCommand,
  SaveMenuLayoutHandler,
  UpdateMenuCommand,
  UpdateMenuHandler,
} from './menus.commands.js';
import { GetMenuHandler, GetMenuQuery, GetPublicMenuHandler, GetPublicMenuQuery, ListMenusHandler, ListMenusQuery } from './menus.queries.js';
import { OrderThrottle, PlaceGuestOrderCommand, PlaceGuestOrderHandler, SetOrderStatusCommand, SetOrderStatusHandler } from './orders.commands.js';
import { CountNewOrdersHandler, CountNewOrdersQuery, ListOrdersHandler, ListOrdersQuery } from './orders.queries.js';

const IdPipe = new ZodPipe(idSchema);

@Controller('menus')
export class MenusController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  list(@UserId() userId: string) {
    return this.queryBus.execute(new ListMenusQuery(userId));
  }

  @Post()
  create(@UserId() userId: string, @Body(new ZodPipe(menuInputSchema)) body: MenuInput) {
    return this.commandBus.execute(new CreateMenuCommand(userId, body));
  }

  @Get(':id')
  get(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.queryBus.execute(new GetMenuQuery(userId, id));
  }

  @Patch(':id')
  @HttpCode(204)
  update(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(menuPatchSchema)) body: MenuPatch) {
    return this.commandBus.execute(new UpdateMenuCommand(userId, id, body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new DeleteMenuCommand(userId, id));
  }

  @Put(':id/layout')
  @HttpCode(204)
  layout(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(menuLayoutSchema)) body: MenuLayout) {
    return this.commandBus.execute(new SaveMenuLayoutCommand(userId, id, body));
  }

  @Post(':id/new-link')
  newLink(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new RegenerateMenuLinkCommand(userId, id));
  }
}

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  list(@UserId() userId: string, @QueryParams(new ZodPipe(orderListQuerySchema)) q: { status?: OrderStatus }) {
    return this.queryBus.execute(new ListOrdersQuery(userId, q.status));
  }

  @Get('count')
  count(@UserId() userId: string) {
    return this.queryBus.execute(new CountNewOrdersQuery(userId));
  }

  @Patch(':id')
  @HttpCode(204)
  setStatus(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(orderStatusSchema)) body: { status: OrderStatus }) {
    return this.commandBus.execute(new SetOrderStatusCommand(userId, id, body.status));
  }
}

/** Guest-facing routes: no session needed. */
@Public()
@Controller('public/menus')
export class PublicMenusController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':slug')
  get(@Param('slug', new ZodPipe(slugSchema)) slug: string) {
    return this.queryBus.execute(new GetPublicMenuQuery(slug));
  }

  @Post(':slug/orders')
  order(@Param('slug', new ZodPipe(slugSchema)) slug: string, @Req() req: Request, @Body(new ZodPipe(guestOrderSchema)) body: GuestOrderInput) {
    return this.commandBus.execute(new PlaceGuestOrderCommand(slug, req.ip ?? 'unknown', body));
  }
}

@Module({
  controllers: [MenusController, OrdersController, PublicMenusController],
  providers: [
    OrderThrottle,
    ListMenusHandler,
    GetMenuHandler,
    GetPublicMenuHandler,
    CreateMenuHandler,
    UpdateMenuHandler,
    DeleteMenuHandler,
    RegenerateMenuLinkHandler,
    SaveMenuLayoutHandler,
    PlaceGuestOrderHandler,
    SetOrderStatusHandler,
    ListOrdersHandler,
    CountNewOrdersHandler,
  ],
})
export class MenusModule {}
