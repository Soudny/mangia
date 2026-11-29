import { Body, Controller, Get, HttpCode, Module, Post, Put, Query as QueryParams } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  menuSuggestionQuerySchema,
  pantrySchema,
  shoppingPlanSchema,
  suggestionsQuerySchema,
  type PantryInput,
  type ShoppingPlanInput,
} from '../../shared/plan.js';
import { UserId } from '../auth/session.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { CookbookModule } from '../cookbook/cookbook.module.js';
import { PricesModule } from '../prices/prices.module.js';
import { PantryRepo } from './pantry.repo.js';
import { SetPantryCommand, SetPantryHandler } from './plan.commands.js';
import {
  GetPantryHandler,
  GetPantryQuery,
  GetShoppingPlanHandler,
  GetShoppingPlanQuery,
  GetSuggestionsHandler,
  GetSuggestionsQuery,
  SuggestMenuHandler,
  SuggestMenuQuery,
} from './plan.queries.js';

@Controller()
export class PlanController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('pantry')
  pantry(@UserId() userId: string) {
    return this.queryBus.execute(new GetPantryQuery(userId));
  }

  @Put('pantry')
  @HttpCode(204)
  setPantry(@UserId() userId: string, @Body(new ZodPipe(pantrySchema)) body: PantryInput) {
    return this.commandBus.execute(new SetPantryCommand(userId, body));
  }

  @Get('plan/suggestions')
  suggestions(@UserId() userId: string, @QueryParams(new ZodPipe(suggestionsQuerySchema)) q: { menuId?: number }) {
    return this.queryBus.execute(new GetSuggestionsQuery(userId, q.menuId));
  }

  @Get('plan/menu-suggestion')
  menuSuggestion(@UserId() userId: string, @QueryParams(new ZodPipe(menuSuggestionQuerySchema)) q: { n: number; menuId?: number }) {
    return this.queryBus.execute(new SuggestMenuQuery(userId, q.n, q.menuId));
  }

  /** A read with a body (the selected dishes), so it is a POST dispatched as a query. */
  @Post('plan/shopping')
  @HttpCode(200)
  shopping(@UserId() userId: string, @Body(new ZodPipe(shoppingPlanSchema)) body: ShoppingPlanInput) {
    return this.queryBus.execute(new GetShoppingPlanQuery(userId, body));
  }
}

@Module({
  imports: [CookbookModule, PricesModule],
  controllers: [PlanController],
  providers: [PantryRepo, SetPantryHandler, GetPantryHandler, GetSuggestionsHandler, SuggestMenuHandler, GetShoppingPlanHandler],
})
export class PlanModule {}
