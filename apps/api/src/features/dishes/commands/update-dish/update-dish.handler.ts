import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateDishCommand } from '@mangia/contracts/dishes';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { DishesRepository } from '../../dishes.repository.js';

export class UpdateDish extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly changes: UpdateDishCommand,
  ) {
    super();
  }
}

@CommandHandler(UpdateDish)
export class UpdateDishHandler implements ICommandHandler<UpdateDish, void> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly dishes: DishesRepository,
  ) {}

  async execute({ userId, id, changes }: UpdateDish): Promise<void> {
    await this.ownership.dish(userId, id);
    if (Object.keys(changes).length === 0) return;
    await this.dishes.update(id, changes);
  }
}
