import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateDishCommand } from '@mangia/contracts/dishes';
import { ValidationError } from '../../../../shared/errors/app-error.js';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { DishPhotos } from '../../dish-photos.js';
import { DishesRepository } from '../../dishes.repository.js';
import { assertCanBeBought } from '../../domain/store-bought.js';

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
    private readonly photos: DishPhotos,
  ) {}

  async execute({ userId, id, changes }: UpdateDish): Promise<void> {
    const dish = await this.ownership.dish(userId, id);
    if (changes.storeBoughtIngredientId !== undefined && changes.storeBoughtIngredientId !== null) {
      assertCanBeBought(dish.kind);
      await this.ownership.ingredient(userId, changes.storeBoughtIngredientId);
    }
    if (changes.course && dish.kind !== 'dish')
      throw ValidationError.invalidInput([{ path: 'course', message: 'Only dishes have a course' }]);
    if (changes.canFreeze && dish.kind !== 'component')
      throw ValidationError.invalidInput([{ path: 'canFreeze', message: 'Only components can be frozen' }]);
    if (changes.imageId) await this.photos.owned(userId, changes.imageId);
    if (Object.keys(changes).length === 0) return;
    await this.dishes.update(id, changes);
  }
}
