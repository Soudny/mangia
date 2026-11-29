import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { and, eq } from 'drizzle-orm';
import type { IngredientInput, IngredientPatch, LinkProductInput } from '../../shared/cookbook.js';
import { DB, type Db } from '../db/db.module.js';
import { ingredients, pantryItems } from '../db/schema.js';
import { CookbookOwnership } from './ownership.js';

export class CreateIngredientCommand extends Command<{ id: number }> {
  constructor(
    readonly userId: string,
    readonly input: IngredientInput,
  ) {
    super();
  }
}

@CommandHandler(CreateIngredientCommand)
export class CreateIngredientHandler implements ICommandHandler<CreateIngredientCommand, { id: number }> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, input }: CreateIngredientCommand) {
    const [row] = await this.db
      .insert(ingredients)
      .values({ userId, name: input.name, category: input.category, isStaple: input.isStaple })
      .returning({ id: ingredients.id });
    return row!;
  }
}

export class UpdateIngredientCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly patch: IngredientPatch,
  ) {
    super();
  }
}

@CommandHandler(UpdateIngredientCommand)
export class UpdateIngredientHandler implements ICommandHandler<UpdateIngredientCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, id, patch }: UpdateIngredientCommand) {
    await this.owns.ingredient(userId, id);
    if (Object.keys(patch).length === 0) return;
    await this.db.update(ingredients).set(patch).where(eq(ingredients.id, id));
  }
}

export class DeleteIngredientCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteIngredientCommand)
export class DeleteIngredientHandler implements ICommandHandler<DeleteIngredientCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, id }: DeleteIngredientCommand) {
    await this.owns.ingredient(userId, id);
    await this.db.transaction(async (tx) => {
      // Recipe lines reference ingredients with RESTRICT: still-used ingredients fail with 409.
      await tx.delete(ingredients).where(eq(ingredients.id, id));
      await tx
        .delete(pantryItems)
        .where(and(eq(pantryItems.userId, userId), eq(pantryItems.itemType, 'ingredient'), eq(pantryItems.itemId, id)));
    });
  }
}

/** Links an ingredient to a store product. The EAN and label are the only price data stored. */
export class LinkProductCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly product: LinkProductInput | null,
  ) {
    super();
  }
}

@CommandHandler(LinkProductCommand)
export class LinkProductHandler implements ICommandHandler<LinkProductCommand, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly owns: CookbookOwnership,
  ) {}

  async execute({ userId, id, product }: LinkProductCommand) {
    await this.owns.ingredient(userId, id);
    await this.db
      .update(ingredients)
      .set({ productEan: product?.ean ?? null, productLabel: product?.label ?? null })
      .where(eq(ingredients.id, id));
  }
}
