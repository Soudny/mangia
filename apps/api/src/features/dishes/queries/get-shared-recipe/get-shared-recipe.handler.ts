import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { SharedRecipe } from '@mangia/contracts/dishes';
import { SharedRecipeReader } from '../../shared-recipe.reader.js';

export class GetSharedRecipe extends Query<SharedRecipe> {
  constructor(
    readonly slug: string,
    /** The reader, when signed in. */
    readonly userId: string | null,
  ) {
    super();
  }
}

/** A recipe anyone with its link can read, for as long as its cook keeps it public. */
@QueryHandler(GetSharedRecipe)
export class GetSharedRecipeHandler implements IQueryHandler<GetSharedRecipe, SharedRecipe> {
  constructor(private readonly reader: SharedRecipeReader) {}

  async execute({ slug, userId }: GetSharedRecipe): Promise<SharedRecipe> {
    const dish = await this.reader.publicDish(slug);
    const [{ recipe, components }, sharedBy] = await Promise.all([this.reader.tree(dish), this.reader.sharerName(dish.userId)]);
    return {
      name: dish.name,
      description: dish.description,
      kind: dish.kind,
      course: dish.course,
      imageId: dish.imageId,
      sourceUrl: dish.sourceUrl,
      sharedBy,
      ownDishId: dish.userId === userId ? dish.id : null,
      recipe,
      components,
    };
  }
}
