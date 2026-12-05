import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import { CreateIngredientCommand, SetIngredientProductsCommand, UpdateIngredientCommand } from '@mangia/contracts/ingredients';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { CreateIngredient } from './commands/create-ingredient/create-ingredient.handler.js';
import { DeleteIngredient } from './commands/delete-ingredient/delete-ingredient.handler.js';
import { SetIngredientProducts } from './commands/set-ingredient-products/set-ingredient-products.handler.js';
import { UpdateIngredient } from './commands/update-ingredient/update-ingredient.handler.js';
import { ListIngredients } from './queries/list-ingredients/list-ingredients.handler.js';

@Controller('ingredients')
export class IngredientsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  list(@UserId() userId: string) {
    return this.queryBus.execute(new ListIngredients(userId));
  }

  @Post()
  create(@UserId() userId: string, @Body(parse(CreateIngredientCommand)) body: CreateIngredientCommand) {
    return this.commandBus.execute(new CreateIngredient(userId, body));
  }

  @Patch(':id')
  @HttpCode(204)
  update(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(UpdateIngredientCommand)) body: UpdateIngredientCommand,
  ) {
    return this.commandBus.execute(new UpdateIngredient(userId, id, body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteIngredient(userId, id));
  }

  /** The store products it is bought as, in the cook's order: the preferred one first, then alternatives. */
  @Put(':id/products')
  @HttpCode(204)
  setProducts(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(SetIngredientProductsCommand)) { products }: SetIngredientProductsCommand,
  ) {
    return this.commandBus.execute(new SetIngredientProducts(userId, id, products));
  }
}
