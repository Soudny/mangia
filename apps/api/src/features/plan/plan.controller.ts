import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import { PlanDishParams, SaveDishReviewCommand } from '@mangia/contracts/lab';
import {
  CreateCookingPlanCommand,
  GetStorePlansQuery,
  GetSuggestionsQuery,
  PlanComponentParams,
  PlanItemParams,
  PlanTaskParams,
  SetComponentFrozenCommand,
  SetItemAtHomeCommand,
  SetTaskDoneCommand,
  SuggestMenuQuery,
  UpdateCookingPlanCommand,
} from '@mangia/contracts/plan';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { CreateCookingPlan } from './commands/create-cooking-plan/create-cooking-plan.handler.js';
import { DeleteCookingPlan } from './commands/delete-cooking-plan/delete-cooking-plan.handler.js';
import { SaveDishReview } from './commands/save-dish-review/save-dish-review.handler.js';
import { SetComponentFrozen } from './commands/set-component-frozen/set-component-frozen.handler.js';
import { SetItemAtHome } from './commands/set-item-at-home/set-item-at-home.handler.js';
import { SetTaskDone } from './commands/set-task-done/set-task-done.handler.js';
import { UpdateCookingPlan } from './commands/update-cooking-plan/update-cooking-plan.handler.js';
import { GetCookingPlan } from './queries/get-cooking-plan/get-cooking-plan.handler.js';
import { GetItemOptions } from './queries/get-item-options/get-item-options.handler.js';
import { GetPlanReviews } from './queries/get-plan-reviews/get-plan-reviews.handler.js';
import { GetStorePlans } from './queries/get-store-plans/get-store-plans.handler.js';
import { GetSuggestions } from './queries/get-suggestions/get-suggestions.handler.js';
import { ListCookingPlans } from './queries/list-cooking-plans/list-cooking-plans.handler.js';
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

  @Get('cooking-plans')
  listCookingPlans(@UserId() userId: string) {
    return this.queryBus.execute(new ListCookingPlans(userId));
  }

  @Post('cooking-plans')
  createCookingPlan(@UserId() userId: string, @Body(parse(CreateCookingPlanCommand)) body: CreateCookingPlanCommand) {
    return this.commandBus.execute(new CreateCookingPlan(userId, body));
  }

  @Get('cooking-plans/:id')
  cookingPlan(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.queryBus.execute(new GetCookingPlan(userId, id));
  }

  @Patch('cooking-plans/:id')
  @HttpCode(204)
  updateCookingPlan(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(UpdateCookingPlanCommand)) body: UpdateCookingPlanCommand,
  ) {
    return this.commandBus.execute(new UpdateCookingPlan(userId, id, body));
  }

  @Delete('cooking-plans/:id')
  @HttpCode(204)
  deleteCookingPlan(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteCookingPlan(userId, id));
  }

  @Put('cooking-plans/:id/items/:ingredientId')
  @HttpCode(204)
  setItemAtHome(
    @UserId() userId: string,
    @Param(parse(PlanItemParams)) { id, ingredientId }: PlanItemParams,
    @Body(parse(SetItemAtHomeCommand)) { hasAtHome }: SetItemAtHomeCommand,
  ) {
    return this.commandBus.execute(new SetItemAtHome(userId, id, ingredientId, hasAtHome));
  }

  @Put('cooking-plans/:id/frozen/:componentId')
  @HttpCode(204)
  setComponentFrozen(
    @UserId() userId: string,
    @Param(parse(PlanComponentParams)) { id, componentId }: PlanComponentParams,
    @Body(parse(SetComponentFrozenCommand)) { isFrozen }: SetComponentFrozenCommand,
  ) {
    return this.commandBus.execute(new SetComponentFrozen(userId, id, componentId, isFrozen));
  }

  @Put('cooking-plans/:id/tasks/:key')
  @HttpCode(204)
  setTaskDone(
    @UserId() userId: string,
    @Param(parse(PlanTaskParams)) { id, key }: PlanTaskParams,
    @Body(parse(SetTaskDoneCommand)) { isDone }: SetTaskDoneCommand,
  ) {
    return this.commandBus.execute(new SetTaskDone(userId, id, key, isDone));
  }

  @Get('cooking-plans/:id/items/:ingredientId/options')
  itemOptions(@UserId() userId: string, @Param(parse(PlanItemParams)) { id, ingredientId }: PlanItemParams) {
    return this.queryBus.execute(new GetItemOptions(userId, id, ingredientId));
  }

  /** Prices the plan at its stores; a read, but slow, as it asks the price source. */
  @Get('cooking-plans/:id/store-plans')
  storePlans(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Query(parse(GetStorePlansQuery)) query: GetStorePlansQuery,
  ) {
    return this.queryBus.execute(new GetStorePlans(userId, id, query));
  }

  @Get('cooking-plans/:id/reviews')
  reviews(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.queryBus.execute(new GetPlanReviews(userId, id));
  }

  @Put('cooking-plans/:id/reviews/:dishId')
  @HttpCode(204)
  saveReview(
    @UserId() userId: string,
    @Param(parse(PlanDishParams)) { id, dishId }: PlanDishParams,
    @Body(parse(SaveDishReviewCommand)) body: SaveDishReviewCommand,
  ) {
    return this.commandBus.execute(new SaveDishReview(userId, id, dishId, body));
  }
}
