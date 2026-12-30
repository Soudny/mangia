import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateVariationCommand } from '@mangia/contracts/dishes';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { VariationChanger } from '../../variation-changer.js';
import { VariationWriter } from '../../variation.writer.js';

const MAX_NAME = 120;

export class CreateVariation extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly versionId: number,
    readonly input: CreateVariationCommand,
  ) {
    super();
  }
}

/**
 * Copies a version into a new experimental one of the same dish, with the changes the cook asks for worked into its
 * recipe when they say any. Those are worked out first, outside the transaction, so nothing is created when they fail.
 */
@CommandHandler(CreateVariation)
export class CreateVariationHandler implements ICommandHandler<CreateVariation, CreatedId> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly changer: VariationChanger,
    private readonly writer: VariationWriter,
  ) {}

  async execute({ userId, versionId, input }: CreateVariation): Promise<CreatedId> {
    const { version, dish } = await this.ownership.version(userId, versionId);
    const changed = input.changes ? await this.changer.change(userId, { dish, version }, input.changes) : null;
    const { instructions, servings, makeAheadMinutes } = changed?.recipe ?? version;
    const created = await this.db.transaction(async (tx) =>
      this.writer.create(tx, {
        userId,
        dishId: dish.id,
        original: version,
        name: input.name ?? changed?.versionName.slice(0, MAX_NAME) ?? '',
        instructions,
        servings,
        makeAheadMinutes,
        lines: changed ? await this.changer.lines(tx, userId, changed.recipe.lines) : null,
        storeBoughtFor: input.storeBoughtFor ?? [],
      }),
    );
    if (changed) void this.changer.translateAdded(userId);
    return created;
  }
}
