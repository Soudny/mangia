import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { Ref } from '@mangia/contracts/cookbook';
import type { CreateDishCommand, LineInput, NewDishLine } from '@mangia/contracts/dishes';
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

const existingRefs = (lines: readonly NewDishLine[]): Ref[] =>
  lines.flatMap((line) => (line.target.kind === 'existing' ? [line.target.ref] : []));

/**
 * Creates a dish or component with its first version. Photos linked from a recipe page are saved first, outside the
 * transaction (one left unused when it fails is swept later). Its lines may name ingredients and components the cook
 * does not have yet: those are created with it, components by name only, all in one transaction.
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
    const [imageId, instructions] = await Promise.all([
      this.photos.photo(userId, input.image),
      input.instructions === undefined ? undefined : this.photos.method(userId, input.instructions),
    ]);
    return this.db.transaction(async (tx) => {
      const { name, description, kind, course, versionName, servings } = input;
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
      });
      const context: NewDishContext = { userId, versionName, created: new Map() };
      const lines: LineInput[] = [];
      for (const { target, quantity, unit, note } of input.lines) {
        const ref = target.kind === 'existing' ? target.ref : await this.writer.refFor(tx, context, target);
        lines.push({ kind: 'item', ref, quantity, unit, note });
      }
      await this.writer.insertLines(tx, versionId, lines);
      return { id };
    });
  }
}
