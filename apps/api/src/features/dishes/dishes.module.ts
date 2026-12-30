import { Module } from '@nestjs/common';
import { AppConfig } from '../../shared/config/app-config.js';
import { CreateDishHandler } from './commands/create-dish/create-dish.handler.js';
import { CreateVariationHandler } from './commands/create-variation/create-variation.handler.js';
import { DeleteDishHandler } from './commands/delete-dish/delete-dish.handler.js';
import { DeleteVersionHandler } from './commands/delete-version/delete-version.handler.js';
import { PairStoreBoughtHandler } from './commands/pair-store-bought/pair-store-bought.handler.js';
import { SaveSharedRecipeHandler } from './commands/save-shared-recipe/save-shared-recipe.handler.js';
import { SaveVersionLinesHandler } from './commands/save-version-lines/save-version-lines.handler.js';
import { SetDishSharingHandler } from './commands/set-dish-sharing/set-dish-sharing.handler.js';
import { SetMainVersionHandler } from './commands/set-main-version/set-main-version.handler.js';
import { UpdateDishHandler } from './commands/update-dish/update-dish.handler.js';
import { UpdateVersionHandler } from './commands/update-version/update-version.handler.js';
import { DeletedDishesRepository } from './deleted-dishes.repository.js';
import { DishPhotos } from './dish-photos.js';
import { DishesController } from './dishes.controller.js';
import { DishesRepository } from './dishes.repository.js';
import { NewDishWriter } from './new-dish.writer.js';
import { GetDishHandler } from './queries/get-dish/get-dish.handler.js';
import { GetSharedRecipeHandler } from './queries/get-shared-recipe/get-shared-recipe.handler.js';
import { GetVersionHandler } from './queries/get-version/get-version.handler.js';
import { ListDishesHandler } from './queries/list-dishes/list-dishes.handler.js';
import { ListSourceDeletionsHandler } from './queries/list-source-deletions/list-source-deletions.handler.js';
import { ReadRecipeSourceHandler } from './queries/read-recipe-source/read-recipe-source.handler.js';
import { ReviseVersionHandler } from './queries/revise-version/revise-version.handler.js';
import { RecipeRefsRepository } from './recipe-refs.repository.js';
import { ClaudeIngredientMatcher } from './recipe-source/claude-ingredient-matcher.js';
import { ClaudeRecipeReader } from './recipe-source/claude-recipe-reader.js';
import { ClaudeRecipeReviser } from './recipe-source/claude-recipe-reviser.js';
import { IngredientMatcher } from './recipe-source/ingredient-matcher.js';
import { RecipePages, WebRecipePages } from './recipe-source/recipe-pages.js';
import { RecipeReader } from './recipe-source/recipe-reader.js';
import { RecipeReviser } from './recipe-source/recipe-reviser.js';
import { SourceMaterials } from './recipe-source/source-material.js';
import { SupadataTranscripts } from './recipe-source/supadata-transcripts.js';
import { VideoTranscripts } from './recipe-source/video-transcripts.js';
import { SharedRecipeCopier } from './shared-recipe.copier.js';
import { SharedRecipeReader } from './shared-recipe.reader.js';
import { SharedRecipesController } from './shared-recipes.controller.js';
import { StoreBoughtWriter } from './store-bought.writer.js';
import { VariationChanger } from './variation-changer.js';
import { VariationWriter } from './variation.writer.js';
import { VersionLinesReader } from './version-lines.reader.js';
import { VersionReviser } from './version-reviser.js';
import { VersionsController } from './versions.controller.js';
import { VersionsRepository } from './versions.repository.js';

@Module({
  controllers: [DishesController, VersionsController, SharedRecipesController],
  providers: [
    DishPhotos,
    SourceMaterials,
    DishesRepository,
    DeletedDishesRepository,
    VersionsRepository,
    RecipeRefsRepository,
    NewDishWriter,
    StoreBoughtWriter,
    VersionLinesReader,
    VersionReviser,
    VariationChanger,
    VariationWriter,
    SharedRecipeReader,
    SharedRecipeCopier,
    { provide: RecipeReader, useClass: ClaudeRecipeReader },
    { provide: RecipeReviser, useClass: ClaudeRecipeReviser },
    { provide: IngredientMatcher, useClass: ClaudeIngredientMatcher },
    { provide: RecipePages, useClass: WebRecipePages },
    {
      provide: VideoTranscripts,
      useFactory: (config: AppConfig) => new SupadataTranscripts({ apiKey: config.env.SUPADATA_API_KEY }),
      inject: [AppConfig],
    },
    ListDishesHandler,
    ListSourceDeletionsHandler,
    ReadRecipeSourceHandler,
    GetDishHandler,
    GetVersionHandler,
    ReviseVersionHandler,
    CreateDishHandler,
    UpdateDishHandler,
    DeleteDishHandler,
    UpdateVersionHandler,
    SaveVersionLinesHandler,
    CreateVariationHandler,
    SetMainVersionHandler,
    DeleteVersionHandler,
    PairStoreBoughtHandler,
    SetDishSharingHandler,
    GetSharedRecipeHandler,
    SaveSharedRecipeHandler,
  ],
})
export class DishesModule {}
