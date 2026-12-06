import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import { replaceImages, storedImageIds } from '@mangia/contracts/images';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { ImageSaver } from '../../../../shared/images/image-saver.js';
import { SharedRecipeCopier } from '../../shared-recipe.copier.js';
import { SharedRecipeReader, type SharedTree } from '../../shared-recipe.reader.js';

export class SaveSharedRecipe extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly slug: string,
  ) {
    super();
  }
}

/**
 * Saves a shared recipe to the reader's cookbook as a dish of their own, its photos copied first (outside the
 * transaction: a copy left unused when it fails is swept later). The cook who shared it gets their own dish back.
 */
@CommandHandler(SaveSharedRecipe)
export class SaveSharedRecipeHandler implements ICommandHandler<SaveSharedRecipe, CreatedId> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly reader: SharedRecipeReader,
    private readonly copier: SharedRecipeCopier,
    private readonly saver: ImageSaver,
  ) {}

  async execute({ userId, slug }: SaveSharedRecipe): Promise<CreatedId> {
    const dish = await this.reader.publicDish(slug);
    if (dish.userId === userId) return { id: dish.id };
    const tree = await this.withCopiedPhotos(userId, await this.reader.tree(dish));
    const names = await this.copier.ingredientNames(tree);
    const id = await this.db.transaction((tx) => this.copier.copy(tx, userId, tree, names));
    // Ingredients still named in one language get the other in the background.
    void this.copier.translateAddedIngredients(userId);
    return { id };
  }

  /** The recipe with its photos, the dish's and the steps', copied as the reader's own; one that is gone is dropped. */
  private async withCopiedPhotos(userId: string, tree: SharedTree): Promise<SharedTree> {
    const { dish, recipe, components } = tree;
    const ids = new Set([dish.imageId, ...[recipe, ...components].flatMap((version) => storedImageIds(version.instructions))]);
    const copies = new Map<string, string | null>();
    await Promise.all(
      [...ids].map(async (id) => {
        if (id) copies.set(id, await this.saver.copy(userId, id));
      }),
    );
    const swap = (instructions: string) =>
      replaceImages(instructions, (source) => {
        if (source.kind !== 'stored') return source;
        const copy = copies.get(source.id);
        return copy ? { kind: 'stored', id: copy } : null;
      });
    return {
      dish: { ...dish, imageId: dish.imageId ? (copies.get(dish.imageId) ?? null) : null },
      recipe: { ...recipe, instructions: swap(recipe.instructions) },
      components: components.map((component) => ({ ...component, instructions: swap(component.instructions) })),
    };
  }
}
