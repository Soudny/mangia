import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { Ref } from '@mangia/contracts/cookbook';
import type { CreateDishCommand, NewDishLine, RecipeLine } from '@mangia/contracts/dishes';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { DishPhotos } from '../../dish-photos.js';
import { NewDishWriter, type NewDishContext } from '../../new-dish.writer.js';

export class CreateDish extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateDishCommand,
  ) {
    super();
  }
}

/** What of the cook's own the lines point at, those of the recipes of new components included. */
const existingRefs = (lines: readonly (NewDishLine | RecipeLine)[]): Ref[] =>
  lines.flatMap(({ target }) => {
    if (target.kind === 'existing') return [target.ref];
    return 'recipe' in target && target.recipe ? existingRefs(target.recipe.lines) : [];
  });

/**
 * Creates a dish or component with its first version. Photos linked from a recipe page are saved first, outside the
 * transaction (one left unused when it fails is swept later). Its lines may name ingredients and components the cook
 * does not have yet: those are created with it, components with the recipe the line brings (or by name only), all
 * in one transaction.
 */
@CommandHandler(CreateDish)
export class CreateDishHandler implements ICommandHandler<CreateDish, CreatedId> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly writer: NewDishWriter,
    private readonly photos: DishPhotos,
  ) {}

  async execute({ userId, input }: CreateDish): Promise<CreatedId> {
    await this.ownership.refs(userId, existingRefs(input.lines));
    const [imageId, instructions, lines] = await Promise.all([
      this.photos.photo(userId, input.image),
      input.instructions === undefined ? undefined : this.photos.method(userId, input.instructions),
      this.withSavedPhotos(userId, input.lines),
    ]);
    const created = await this.db.transaction(async (tx) => {
      const { name, description, kind, course, versionName, servings, makeAheadMinutes, sourceUrl } = input;
      const { id, versionId } = await this.writer.create(tx, {
        userId,
        name,
        description,
        kind,
        course: kind === 'dish' ? course : null,
        imageId,
        versionName,
        instructions,
        servings,
        makeAheadMinutes,
        sourceUrl,
      });
      const context: NewDishContext = { userId, versionName, created: new Map() };
      await this.writer.insertLines(tx, context, versionId, lines);
      return { id };
    });
    // Ingredients the dish added get their Croatian and English names in the background.
    void this.writer.translateAddedIngredients(userId);
    return created;
  }

  /** The lines with the photos linked in new components' methods saved. */
  private async withSavedPhotos(userId: string, lines: readonly NewDishLine[]): Promise<NewDishLine[]> {
    return Promise.all(
      lines.map(async (line) => {
        const { target } = line;
        if (target.kind === 'existing' || !target.recipe) return line;
        const instructions = await this.photos.method(userId, target.recipe.instructions);
        return { ...line, target: { ...target, recipe: { ...target.recipe, instructions } } };
      }),
    );
  }
}
