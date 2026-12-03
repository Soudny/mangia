import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { SaveMenuDishesCommand } from '@mangia/contracts/menus';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { assertDishesCanGoOnMenu, menuItemRows } from '../../domain/menu-dishes.js';
import { MenusRepository } from '../../menus.repository.js';

export class SaveMenuDishes extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly input: SaveMenuDishesCommand,
  ) {
    super();
  }
}

/** Replaces the dishes on a menu, in order. The menu groups them by course when it is shown. */
@CommandHandler(SaveMenuDishes)
export class SaveMenuDishesHandler implements ICommandHandler<SaveMenuDishes, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly menus: MenusRepository,
  ) {}

  async execute({ userId, id, input }: SaveMenuDishes): Promise<void> {
    await this.menus.assertOwned(userId, id);
    const { dishIds } = input;
    if (dishIds.length > 0) assertDishesCanGoOnMenu(dishIds, await this.menus.findDishKinds(userId, dishIds));
    await this.db.transaction(async (tx) => {
      await this.menus.clearItems(tx, id);
      await this.menus.insertItems(tx, menuItemRows(id, dishIds));
      await this.menus.touch(tx, id);
    });
  }
}
