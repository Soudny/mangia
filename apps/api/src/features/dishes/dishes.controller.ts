import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import {
  CreateDishCommand,
  DeleteDishCommand,
  ListDishesQuery,
  PairStoreBoughtCommand,
  ReadRecipeSourceQuery,
  SetDishSharingCommand,
  SourceDeletionsQuery,
  UpdateDishCommand,
} from '@mangia/contracts/dishes';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { CreateDish } from './commands/create-dish/create-dish.handler.js';
import { DeleteDish } from './commands/delete-dish/delete-dish.handler.js';
import { PairStoreBought } from './commands/pair-store-bought/pair-store-bought.handler.js';
import { SetDishSharing } from './commands/set-dish-sharing/set-dish-sharing.handler.js';
import { UpdateDish } from './commands/update-dish/update-dish.handler.js';
import { GetDish } from './queries/get-dish/get-dish.handler.js';
import { ListDishes } from './queries/list-dishes/list-dishes.handler.js';
import { ListSourceDeletions } from './queries/list-source-deletions/list-source-deletions.handler.js';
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

  /** Says an ingredient or component can be bought or made; answers with the id of its counterpart. */
  @Post('store-bought-pairs')
  pairStoreBought(@UserId() userId: string, @Body(parse(PairStoreBoughtCommand)) body: PairStoreBoughtCommand) {
    return this.commandBus.execute(new PairStoreBought(userId, body));
  }

  /** A read that takes a large body (a link or a pasted recipe), so it is a POST. It never writes. */
  @Post('read-source')
  @HttpCode(200)
  readSource(@UserId() userId: string, @Body(parse(ReadRecipeSourceQuery)) body: ReadRecipeSourceQuery) {
    return this.queryBus.execute(new ReadRecipeSource(userId, body));
  }

  /** The dishes read from a link that the cook deleted, and why: asked before reading the link again. */
  @Get('source-deletions')
  sourceDeletions(@UserId() userId: string, @Query(parse(SourceDeletionsQuery)) { url }: SourceDeletionsQuery) {
    return this.queryBus.execute(new ListSourceDeletions(userId, url));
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

  /** Turns the dish's public link on or off; answers whether it is public and its link's slug. */
  @Put(':id/sharing')
  setSharing(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(SetDishSharingCommand)) { isPublic }: SetDishSharingCommand,
  ) {
    return this.commandBus.execute(new SetDishSharing(userId, id, isPublic));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(DeleteDishCommand)) { reason }: DeleteDishCommand,
  ) {
    return this.commandBus.execute(new DeleteDish(userId, id, reason));
  }
}
