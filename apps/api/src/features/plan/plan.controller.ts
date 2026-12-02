import { Body, Controller, Get, HttpCode, Put, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { GetShoppingPlanQuery, GetSuggestionsQuery, SetPantryCommand, SuggestMenuQuery } from '@mangia/contracts/plan';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { SetPantry } from './commands/set-pantry/set-pantry.handler.js';
import { GetPantry } from './queries/get-pantry/get-pantry.handler.js';
import { GetShoppingPlan } from './queries/get-shopping-plan/get-shopping-plan.handler.js';
import { GetSuggestions } from './queries/get-suggestions/get-suggestions.handler.js';
import { SuggestMenu } from './queries/suggest-menu/suggest-menu.handler.js';

@Controller()
export class PlanController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('pantry')
  pantry(@UserId() userId: string) {
    return this.queryBus.execute(new GetPantry(userId));
  }

  @Put('pantry')
  @HttpCode(204)
  setPantry(@UserId() userId: string, @Body(parse(SetPantryCommand)) body: SetPantryCommand) {
    return this.commandBus.execute(new SetPantry(userId, body));
  }

  @Get('plan/suggestions')
  suggestions(@UserId() userId: string, @Query(parse(GetSuggestionsQuery)) query: GetSuggestionsQuery) {
    return this.queryBus.execute(new GetSuggestions(userId, query));
  }

  @Get('plan/menu-suggestion')
  menuSuggestion(@UserId() userId: string, @Query(parse(SuggestMenuQuery)) query: SuggestMenuQuery) {
    return this.queryBus.execute(new SuggestMenu(userId, query));
  }

  @Get('plan/shopping')
  shopping(@UserId() userId: string, @Query(parse(GetShoppingPlanQuery)) query: GetShoppingPlanQuery) {
    return this.queryBus.execute(new GetShoppingPlan(userId, query));
  }
}
