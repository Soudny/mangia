import { Module } from '@nestjs/common';
import { CreateIngredientHandler } from './commands/create-ingredient/create-ingredient.handler.js';
import { DeleteIngredientHandler } from './commands/delete-ingredient/delete-ingredient.handler.js';
import { LinkIngredientProductHandler } from './commands/link-ingredient-product/link-ingredient-product.handler.js';
import { UnlinkIngredientProductHandler } from './commands/unlink-ingredient-product/unlink-ingredient-product.handler.js';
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
    LinkIngredientProductHandler,
    UnlinkIngredientProductHandler,
  ],
})
export class IngredientsModule {}
