import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import { CreateMenuCommand, SaveMenuDishesCommand, UpdateMenuCommand } from '@mangia/contracts/menus';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { CreateMenu } from './commands/create-menu/create-menu.handler.js';
import { DeleteMenu } from './commands/delete-menu/delete-menu.handler.js';
import { RegenerateMenuLink } from './commands/regenerate-menu-link/regenerate-menu-link.handler.js';
import { SaveMenuDishes } from './commands/save-menu-dishes/save-menu-dishes.handler.js';
import { UpdateMenu } from './commands/update-menu/update-menu.handler.js';
import { GetMenu } from './queries/get-menu/get-menu.handler.js';
import { ListMenus } from './queries/list-menus/list-menus.handler.js';

@Controller('menus')
export class MenusController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  list(@UserId() userId: string) {
    return this.queryBus.execute(new ListMenus(userId));
  }

  @Post()
  create(@UserId() userId: string, @Body(parse(CreateMenuCommand)) body: CreateMenuCommand) {
    return this.commandBus.execute(new CreateMenu(userId, body));
  }

  @Get(':id')
  get(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.queryBus.execute(new GetMenu(userId, id));
  }

  @Patch(':id')
  @HttpCode(204)
  update(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams, @Body(parse(UpdateMenuCommand)) body: UpdateMenuCommand) {
    return this.commandBus.execute(new UpdateMenu(userId, id, body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteMenu(userId, id));
  }

  @Put(':id/dishes')
  @HttpCode(204)
  saveDishes(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(SaveMenuDishesCommand)) body: SaveMenuDishesCommand,
  ) {
    return this.commandBus.execute(new SaveMenuDishes(userId, id, body));
  }

  @Post(':id/new-link')
  @HttpCode(204)
  regenerateLink(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new RegenerateMenuLink(userId, id));
  }
}
