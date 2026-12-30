import { Module } from '@nestjs/common';
import { CreateCookingPlanHandler } from './commands/create-cooking-plan/create-cooking-plan.handler.js';
import { DeleteCookingPlanHandler } from './commands/delete-cooking-plan/delete-cooking-plan.handler.js';
import { SaveDishReviewHandler } from './commands/save-dish-review/save-dish-review.handler.js';
import { SetComponentFrozenHandler } from './commands/set-component-frozen/set-component-frozen.handler.js';
import { SetItemAtHomeHandler } from './commands/set-item-at-home/set-item-at-home.handler.js';
import { SetTaskDoneHandler } from './commands/set-task-done/set-task-done.handler.js';
import { UpdateCookingPlanHandler } from './commands/update-cooking-plan/update-cooking-plan.handler.js';
import { CookingPlanReader } from './cooking-plan.reader.js';
import { CookingPlansRepository } from './cooking-plans.repository.js';
import { PlanCookbookReader } from './plan-cookbook.reader.js';
import { PlanFrozenRepository } from './plan-frozen.repository.js';
import { PlanReviewsRepository } from './plan-reviews.repository.js';
import { PlanController } from './plan.controller.js';
import { PlanningInputsReader } from './planning-inputs.js';
import { GetCookingPlanHandler } from './queries/get-cooking-plan/get-cooking-plan.handler.js';
import { GetItemOptionsHandler } from './queries/get-item-options/get-item-options.handler.js';
import { GetPlanReviewsHandler } from './queries/get-plan-reviews/get-plan-reviews.handler.js';
import { GetStorePlansHandler } from './queries/get-store-plans/get-store-plans.handler.js';
import { GetSuggestionsHandler } from './queries/get-suggestions/get-suggestions.handler.js';
import { ListCookingPlansHandler } from './queries/list-cooking-plans/list-cooking-plans.handler.js';
import { SuggestMenuHandler } from './queries/suggest-menu/suggest-menu.handler.js';
import { ShoppingPrices } from './shopping-prices.js';

@Module({
  controllers: [PlanController],
  providers: [
    PlanningInputsReader,
    ShoppingPrices,
    CookingPlansRepository,
    CookingPlanReader,
    PlanCookbookReader,
    PlanFrozenRepository,
    GetSuggestionsHandler,
    SuggestMenuHandler,
    CreateCookingPlanHandler,
    UpdateCookingPlanHandler,
    SetItemAtHomeHandler,
    SetComponentFrozenHandler,
    SetTaskDoneHandler,
    DeleteCookingPlanHandler,
    ListCookingPlansHandler,
    GetCookingPlanHandler,
    GetStorePlansHandler,
    GetItemOptionsHandler,
    PlanReviewsRepository,
    GetPlanReviewsHandler,
    SaveDishReviewHandler,
  ],
})
export class PlanModule {}
