import { Module } from '@nestjs/common';
import { CreateShoppingPlanHandler } from './commands/create-shopping-plan/create-shopping-plan.handler.js';
import { DeleteShoppingPlanHandler } from './commands/delete-shopping-plan/delete-shopping-plan.handler.js';
import { SetItemAtHomeHandler } from './commands/set-item-at-home/set-item-at-home.handler.js';
import { UpdateShoppingPlanHandler } from './commands/update-shopping-plan/update-shopping-plan.handler.js';
import { PlanController } from './plan.controller.js';
import { PlanningInputsReader } from './planning-inputs.js';
import { GetItemOptionsHandler } from './queries/get-item-options/get-item-options.handler.js';
import { GetShoppingPlanHandler } from './queries/get-shopping-plan/get-shopping-plan.handler.js';
import { GetStorePlansHandler } from './queries/get-store-plans/get-store-plans.handler.js';
import { GetSuggestionsHandler } from './queries/get-suggestions/get-suggestions.handler.js';
import { ListShoppingPlansHandler } from './queries/list-shopping-plans/list-shopping-plans.handler.js';
import { SuggestMenuHandler } from './queries/suggest-menu/suggest-menu.handler.js';
import { ShoppingPlanReader } from './shopping-plan.reader.js';
import { ShoppingPlansRepository } from './shopping-plans.repository.js';
import { ShoppingPrices } from './shopping-prices.js';

@Module({
  controllers: [PlanController],
  providers: [
    PlanningInputsReader,
    ShoppingPrices,
    ShoppingPlansRepository,
    ShoppingPlanReader,
    GetSuggestionsHandler,
    SuggestMenuHandler,
    CreateShoppingPlanHandler,
    UpdateShoppingPlanHandler,
    SetItemAtHomeHandler,
    DeleteShoppingPlanHandler,
    ListShoppingPlansHandler,
    GetShoppingPlanHandler,
    GetStorePlansHandler,
    GetItemOptionsHandler,
  ],
})
export class PlanModule {}
