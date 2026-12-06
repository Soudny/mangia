import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { eq } from 'drizzle-orm';
import type { DishSharing } from '@mangia/contracts/dishes';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { dishes } from '../../../../shared/db/schema.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { withFreshSlug } from '../../../../shared/slugs/fresh-slug.js';

export class SetDishSharing extends Command<DishSharing> {
  constructor(
    readonly userId: string,
    readonly dishId: number,
    readonly isPublic: boolean,
  ) {
    super();
  }
}

/**
 * Turns a dish's public link on or off. Its link is made the first time it is shared and kept after, so sharing it
 * again brings back the same link.
 */
@CommandHandler(SetDishSharing)
export class SetDishSharingHandler implements ICommandHandler<SetDishSharing, DishSharing> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
  ) {}

  async execute({ userId, dishId, isPublic }: SetDishSharing): Promise<DishSharing> {
    const dish = await this.ownership.dish(userId, dishId);
    if (dish.shareSlug === null && isPublic) {
      const slug = await withFreshSlug(async (shareSlug) => {
        await this.db.update(dishes).set({ shareSlug, isPublic }).where(eq(dishes.id, dishId));
        return shareSlug;
      });
      return { isPublic, slug };
    }
    await this.db.update(dishes).set({ isPublic }).where(eq(dishes.id, dishId));
    return { isPublic, slug: dish.shareSlug };
  }
}
