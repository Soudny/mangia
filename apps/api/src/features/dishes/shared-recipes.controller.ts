import { Controller, Get, Param, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { SlugParams } from '@mangia/contracts/common';
import { OptionalUserId, UserId } from '../../shared/http/current-user.decorator.js';
import { Public } from '../../shared/http/public.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { SaveSharedRecipe } from './commands/save-shared-recipe/save-shared-recipe.handler.js';
import { GetSharedRecipe } from './queries/get-shared-recipe/get-shared-recipe.handler.js';

/** Recipes their cooks made public: anyone with the link reads one, a signed-in cook saves it to their cookbook. */
@Controller('shared-recipes')
export class SharedRecipesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Public()
  @Get(':slug')
  get(@Param(parse(SlugParams)) { slug }: SlugParams, @OptionalUserId() userId: string | null) {
    return this.queryBus.execute(new GetSharedRecipe(slug, userId));
  }

  /** Answers the id of the reader's new dish (their own, when they are the cook who shared it). */
  @Post(':slug/save')
  save(@UserId() userId: string, @Param(parse(SlugParams)) { slug }: SlugParams) {
    return this.commandBus.execute(new SaveSharedRecipe(userId, slug));
  }
}
