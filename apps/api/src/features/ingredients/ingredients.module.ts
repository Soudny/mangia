import { Module } from '@nestjs/common';
import { CreateIngredientHandler } from './commands/create-ingredient/create-ingredient.handler.js';
import { DeleteIngredientHandler } from './commands/delete-ingredient/delete-ingredient.handler.js';
import { SetIngredientProductsHandler } from './commands/set-ingredient-products/set-ingredient-products.handler.js';
import { UpdateIngredientHandler } from './commands/update-ingredient/update-ingredient.handler.js';
import { IngredientsController } from './ingredients.controller.js';
import { IngredientsRepository } from './ingredients.repository.js';
import { ListIngredientsHandler } from './queries/list-ingredients/list-ingredients.handler.js';

@Module({
  controllers: [IngredientsController],
  providers: [
    IngredientsRepository,
    ListIngredientsHandler,
    CreateIngredientHandler,
    UpdateIngredientHandler,
    DeleteIngredientHandler,
    SetIngredientProductsHandler,
  ],
})
export class IngredientsModule {}
