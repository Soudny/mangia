import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { PairStoreBoughtCommand } from '@mangia/contracts/dishes';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { assertCanBeBought } from '../../domain/store-bought.js';
import { StoreBoughtWriter } from '../../store-bought.writer.js';

export class PairStoreBought extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: PairStoreBoughtCommand,
  ) {
    super();
  }
}

/**
 * Marks an ingredient or component as something the cook can buy or make. A component gets the ingredient of the
 * same name as its store-bought alternative; an ingredient gets a component of its name to make it. Either side is
 * created when missing. Answers with the counterpart's id; pairing what is already paired changes nothing.
 */
@CommandHandler(PairStoreBought)
export class PairStoreBoughtHandler implements ICommandHandler<PairStoreBought, CreatedId> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ownership: CookbookOwnership,
    private readonly storeBought: StoreBoughtWriter,
  ) {}

  async execute({ userId, input: { ref, versionName } }: PairStoreBought): Promise<CreatedId> {
    if (ref.type === 'component') {
      const dish = await this.ownership.dish(userId, ref.id);
      assertCanBeBought(dish.kind);
      if (dish.storeBoughtIngredientId !== null) return { id: dish.storeBoughtIngredientId };
      return { id: await this.db.transaction((tx) => this.storeBought.buyComponent(tx, userId, dish)) };
    }
    const ingredient = await this.ownership.ingredient(userId, ref.id);
    return { id: await this.db.transaction((tx) => this.storeBought.makeIngredient(tx, userId, ingredient, versionName)) };
  }
}
