import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UpdateMenuCommand } from '@mangia/contracts/menus';
import { MenusRepository } from '../../menus.repository.js';

export class UpdateMenu extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
    readonly changes: UpdateMenuCommand,
  ) {
    super();
  }
}

@CommandHandler(UpdateMenu)
export class UpdateMenuHandler implements ICommandHandler<UpdateMenu, void> {
  constructor(private readonly menus: MenusRepository) {}

  async execute({ userId, id, changes }: UpdateMenu): Promise<void> {
    await this.menus.assertOwned(userId, id);
    if (Object.keys(changes).length === 0) return;
    await this.menus.update(id, changes);
  }
}
