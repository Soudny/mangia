import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { PlaceGuestOrderCommand, SlugParams } from '@mangia/contracts/menus';
import { ClientIp } from '../../shared/http/current-user.decorator.js';
import { Public } from '../../shared/http/public.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { PlaceGuestOrder } from './commands/place-guest-order/place-guest-order.handler.js';
import { GetPublicMenu } from './queries/get-public-menu/get-public-menu.handler.js';

@Public()
@Controller('public/menus')
export class PublicMenusController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':slug')
  get(@Param(parse(SlugParams)) { slug }: SlugParams) {
    return this.queryBus.execute(new GetPublicMenu(slug));
  }

  @Post(':slug/orders')
  @HttpCode(204)
  placeOrder(
    @Param(parse(SlugParams)) { slug }: SlugParams,
    @ClientIp() ip: string,
    @Body(parse(PlaceGuestOrderCommand)) body: PlaceGuestOrderCommand,
  ) {
    return this.commandBus.execute(new PlaceGuestOrder(slug, ip, body));
  }
}
