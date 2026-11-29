import { Body, Controller, Delete, Get, HttpCode, Module, Param, Patch, Post, Put, Query as QueryParams } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  dishInputSchema,
  dishListQuerySchema,
  dishPatchSchema,
  idSchema,
  ingredientInputSchema,
  ingredientPatchSchema,
  linkProductSchema,
  saveLinesSchema,
  variationInputSchema,
  versionPatchSchema,
  type DishInput,
  type DishKind,
  type DishPatch,
  type IngredientInput,
  type IngredientPatch,
  type LinkProductInput,
  type SaveLinesInput,
  type VersionPatch,
} from '../../shared/cookbook.js';
import { UserId } from '../auth/session.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { CookbookGraphRepo } from './cookbook-graph.repo.js';
import {
  CreateDishCommand,
  CreateDishHandler,
  CreateVariationCommand,
  CreateVariationHandler,
  DeleteDishCommand,
  DeleteDishHandler,
  DeleteVersionCommand,
  DeleteVersionHandler,
  SaveVersionLinesCommand,
  SaveVersionLinesHandler,
  SetMainVersionCommand,
  SetMainVersionHandler,
  UpdateDishCommand,
  UpdateDishHandler,
  UpdateVersionCommand,
  UpdateVersionHandler,
} from './dishes.commands.js';
import { GetDishHandler, GetDishQuery, GetVersionHandler, GetVersionQuery, ListDishesHandler, ListDishesQuery } from './dishes.queries.js';
import {
  CreateIngredientCommand,
  CreateIngredientHandler,
  DeleteIngredientCommand,
  DeleteIngredientHandler,
  LinkProductCommand,
  LinkProductHandler,
  UpdateIngredientCommand,
  UpdateIngredientHandler,
} from './ingredients.commands.js';
import { ListIngredientsHandler, ListIngredientsQuery } from './ingredients.queries.js';
import { CookbookOwnership } from './ownership.js';

const IdPipe = new ZodPipe(idSchema);

@Controller('ingredients')
export class IngredientsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  list(@UserId() userId: string) {
    return this.queryBus.execute(new ListIngredientsQuery(userId));
  }

  @Post()
  create(@UserId() userId: string, @Body(new ZodPipe(ingredientInputSchema)) body: IngredientInput) {
    return this.commandBus.execute(new CreateIngredientCommand(userId, body));
  }

  @Patch(':id')
  @HttpCode(204)
  update(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(ingredientPatchSchema)) body: IngredientPatch) {
    return this.commandBus.execute(new UpdateIngredientCommand(userId, id, body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new DeleteIngredientCommand(userId, id));
  }

  @Put(':id/product')
  @HttpCode(204)
  linkProduct(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(linkProductSchema)) body: LinkProductInput) {
    return this.commandBus.execute(new LinkProductCommand(userId, id, body));
  }

  @Delete(':id/product')
  @HttpCode(204)
  unlinkProduct(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new LinkProductCommand(userId, id, null));
  }
}

@Controller('dishes')
export class DishesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  list(@UserId() userId: string, @QueryParams(new ZodPipe(dishListQuerySchema)) query: { kind?: DishKind }) {
    return this.queryBus.execute(new ListDishesQuery(userId, query.kind));
  }

  @Post()
  create(@UserId() userId: string, @Body(new ZodPipe(dishInputSchema)) body: DishInput) {
    return this.commandBus.execute(new CreateDishCommand(userId, body));
  }

  @Get(':id')
  get(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.queryBus.execute(new GetDishQuery(userId, id));
  }

  @Patch(':id')
  @HttpCode(204)
  update(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(dishPatchSchema)) body: DishPatch) {
    return this.commandBus.execute(new UpdateDishCommand(userId, id, body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new DeleteDishCommand(userId, id));
  }
}

@Controller('versions')
export class VersionsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  get(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.queryBus.execute(new GetVersionQuery(userId, id));
  }

  @Patch(':id')
  @HttpCode(204)
  update(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(versionPatchSchema)) body: VersionPatch) {
    return this.commandBus.execute(new UpdateVersionCommand(userId, id, body));
  }

  @Put(':id/lines')
  @HttpCode(204)
  saveLines(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(saveLinesSchema)) body: SaveLinesInput) {
    return this.commandBus.execute(new SaveVersionLinesCommand(userId, id, body.lines));
  }

  @Post(':id/variations')
  variation(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(variationInputSchema)) body: { name?: string }) {
    return this.commandBus.execute(new CreateVariationCommand(userId, id, body.name));
  }

  @Post(':id/main')
  @HttpCode(204)
  makeMain(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new SetMainVersionCommand(userId, id));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new DeleteVersionCommand(userId, id));
  }
}

@Module({
  controllers: [IngredientsController, DishesController, VersionsController],
  providers: [
    CookbookOwnership,
    CookbookGraphRepo,
    ListIngredientsHandler,
    CreateIngredientHandler,
    UpdateIngredientHandler,
    DeleteIngredientHandler,
    LinkProductHandler,
    ListDishesHandler,
    GetDishHandler,
    GetVersionHandler,
    CreateDishHandler,
    UpdateDishHandler,
    DeleteDishHandler,
    UpdateVersionHandler,
    SaveVersionLinesHandler,
    CreateVariationHandler,
    SetMainVersionHandler,
    DeleteVersionHandler,
  ],
  exports: [CookbookOwnership, CookbookGraphRepo],
})
export class CookbookModule {}
