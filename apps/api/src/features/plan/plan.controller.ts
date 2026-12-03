import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import {
  CreateShoppingPlanCommand,
  GetStorePlansQuery,
  GetSuggestionsQuery,
  PlanItemParams,
  SetItemAtHomeCommand,
  SuggestMenuQuery,
  UpdateShoppingPlanCommand,
} from '@mangia/contracts/plan';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { CreateShoppingPlan } from './commands/create-shopping-plan/create-shopping-plan.handler.js';
import { DeleteShoppingPlan } from './commands/delete-shopping-plan/delete-shopping-plan.handler.js';
import { SetItemAtHome } from './commands/set-item-at-home/set-item-at-home.handler.js';
import { UpdateShoppingPlan } from './commands/update-shopping-plan/update-shopping-plan.handler.js';
import { GetItemOptions } from './queries/get-item-options/get-item-options.handler.js';
import { GetShoppingPlan } from './queries/get-shopping-plan/get-shopping-plan.handler.js';
import { GetStorePlans } from './queries/get-store-plans/get-store-plans.handler.js';
import { GetSuggestions } from './queries/get-suggestions/get-suggestions.handler.js';
import { ListShoppingPlans } from './queries/list-shopping-plans/list-shopping-plans.handler.js';
import { SuggestMenu } from './queries/suggest-menu/suggest-menu.handler.js';

@Controller()
export class PlanController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('plan/suggestions')
  suggestions(@UserId() userId: string, @Query(parse(GetSuggestionsQuery)) query: GetSuggestionsQuery) {
    return this.queryBus.execute(new GetSuggestions(userId, query));
  }

  @Get('plan/menu-suggestion')
  menuSuggestion(@UserId() userId: string, @Query(parse(SuggestMenuQuery)) query: SuggestMenuQuery) {
    return this.queryBus.execute(new SuggestMenu(userId, query));
  }

  @Get('shopping-plans')
  listShoppingPlans(@UserId() userId: string) {
    return this.queryBus.execute(new ListShoppingPlans(userId));
  }

  @Post('shopping-plans')
  createShoppingPlan(@UserId() userId: string, @Body(parse(CreateShoppingPlanCommand)) body: CreateShoppingPlanCommand) {
    return this.commandBus.execute(new CreateShoppingPlan(userId, body));
  }

  @Get('shopping-plans/:id')
  shoppingPlan(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.queryBus.execute(new GetShoppingPlan(userId, id));
  }

  @Patch('shopping-plans/:id')
  @HttpCode(204)
  updateShoppingPlan(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(UpdateShoppingPlanCommand)) body: UpdateShoppingPlanCommand,
  ) {
    return this.commandBus.execute(new UpdateShoppingPlan(userId, id, body));
  }

  @Delete('shopping-plans/:id')
  @HttpCode(204)
  deleteShoppingPlan(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteShoppingPlan(userId, id));
  }

  @Put('shopping-plans/:id/items/:ingredientId')
  @HttpCode(204)
  setItemAtHome(
    @UserId() userId: string,
    @Param(parse(PlanItemParams)) { id, ingredientId }: PlanItemParams,
    @Body(parse(SetItemAtHomeCommand)) { hasAtHome }: SetItemAtHomeCommand,
  ) {
    return this.commandBus.execute(new SetItemAtHome(userId, id, ingredientId, hasAtHome));
  }

  @Get('shopping-plans/:id/items/:ingredientId/options')
  itemOptions(@UserId() userId: string, @Param(parse(PlanItemParams)) { id, ingredientId }: PlanItemParams) {
    return this.queryBus.execute(new GetItemOptions(userId, id, ingredientId));
  }

  /** Prices the plan at its stores; a read, but slow, as it asks the price source. */
  @Get('shopping-plans/:id/store-plans')
  storePlans(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Query(parse(GetStorePlansQuery)) query: GetStorePlansQuery,
  ) {
    return this.queryBus.execute(new GetStorePlans(userId, id, query));
  }
}
