import { Inject } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { SaveMenuLayoutCommand } from '@mangia/contracts/menus';
import { DB, type Db, type Tx } from '../../../../shared/db/db.module.js';
import { assertDishesCanGoOnMenu, keptSectionIds, layoutDishIds, menuItemRows } from '../../domain/menu-layout.js';
import { MenusRepository } from '../../menus.repository.js';

export class SaveMenuLayout extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly layout: SaveMenuLayoutCommand,
  ) {
    super();
  }
}

@CommandHandler(SaveMenuLayout)
export class SaveMenuLayoutHandler implements ICommandHandler<SaveMenuLayout, void> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly menus: MenusRepository,
  ) {}

  async execute({ userId, id, layout }: SaveMenuLayout): Promise<void> {
    await this.menus.assertOwned(userId, id);
    const dishIds = layoutDishIds(layout);
    if (dishIds.length > 0) assertDishesCanGoOnMenu(dishIds, await this.menus.findDishKinds(userId, dishIds));
    await this.db.transaction(async (tx) => {
      await this.replaceLayout(tx, id, layout);
    });
  }

  private async replaceLayout(tx: Tx, menuId: number, layout: SaveMenuLayoutCommand): Promise<void> {
    const existingIds = await this.menus.sectionIds(tx, menuId);
    const kept = keptSectionIds(existingIds, layout);
    await this.menus.clearItems(tx, menuId);
    await this.menus.deleteSections(
      tx,
      existingIds.filter((sectionId) => !kept.has(sectionId)),
    );
    const sectionIds: number[] = [];
    for (const [position, section] of layout.sections.entries()) {
      const keptId = section.id !== undefined && kept.has(section.id) ? section.id : undefined;
      sectionIds.push(await this.menus.saveSection(tx, menuId, { id: keptId, name: section.name, position }));
    }
    await this.menus.insertItems(tx, menuItemRows(menuId, sectionIds, layout));
    await this.menus.touch(tx, menuId);
  }
}
