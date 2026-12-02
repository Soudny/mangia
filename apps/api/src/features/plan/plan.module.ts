import { Module } from '@nestjs/common';
import { SetPantryHandler } from './commands/set-pantry/set-pantry.handler.js';
import { PantryRepository } from './pantry.repository.js';
import { PlanController } from './plan.controller.js';
import { PlanningInputsReader } from './planning-inputs.js';
import { GetPantryHandler } from './queries/get-pantry/get-pantry.handler.js';
import { GetShoppingPlanHandler } from './queries/get-shopping-plan/get-shopping-plan.handler.js';
import { GetSuggestionsHandler } from './queries/get-suggestions/get-suggestions.handler.js';
import { SuggestMenuHandler } from './queries/suggest-menu/suggest-menu.handler.js';
import { ShoppingPrices } from './shopping-prices.js';

@Module({
  controllers: [PlanController],
  providers: [
    PantryRepository,
    PlanningInputsReader,
    ShoppingPrices,
    SetPantryHandler,
    GetPantryHandler,
    GetSuggestionsHandler,
    SuggestMenuHandler,
    GetShoppingPlanHandler,
  ],
})
export class PlanModule {}
