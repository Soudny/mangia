import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import { CreateDishCommand, ListDishesQuery, ReadRecipeSourceQuery, UpdateDishCommand } from '@mangia/contracts/dishes';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { CreateDish } from './commands/create-dish/create-dish.handler.js';
import { DeleteDish } from './commands/delete-dish/delete-dish.handler.js';
import { UpdateDish } from './commands/update-dish/update-dish.handler.js';
import { GetDish } from './queries/get-dish/get-dish.handler.js';
import { ListDishes } from './queries/list-dishes/list-dishes.handler.js';
import { ReadRecipeSource } from './queries/read-recipe-source/read-recipe-source.handler.js';

@Controller('dishes')
export class DishesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  list(@UserId() userId: string, @Query(parse(ListDishesQuery)) { kind }: ListDishesQuery) {
    return this.queryBus.execute(new ListDishes(userId, kind));
  }

  @Post()
  create(@UserId() userId: string, @Body(parse(CreateDishCommand)) body: CreateDishCommand) {
    return this.commandBus.execute(new CreateDish(userId, body));
  }

  /** A read that takes a large body (a link or a pasted recipe), so it is a POST. It never writes. */
  @Post('read-source')
  @HttpCode(200)
  readSource(@UserId() userId: string, @Body(parse(ReadRecipeSourceQuery)) body: ReadRecipeSourceQuery) {
    return this.queryBus.execute(new ReadRecipeSource(userId, body));
  }

  @Get(':id')
  get(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.queryBus.execute(new GetDish(userId, id));
  }

  @Patch(':id')
  @HttpCode(204)
  update(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams, @Body(parse(UpdateDishCommand)) body: UpdateDishCommand) {
    return this.commandBus.execute(new UpdateDish(userId, id, body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteDish(userId, id));
  }
}
