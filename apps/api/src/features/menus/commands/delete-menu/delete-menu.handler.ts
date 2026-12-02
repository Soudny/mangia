import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { MenusRepository } from '../../menus.repository.js';

export class DeleteMenu extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteMenu)
export class DeleteMenuHandler implements ICommandHandler<DeleteMenu, void> {
  constructor(private readonly menus: MenusRepository) {}

  async execute({ userId, id }: DeleteMenu): Promise<void> {
    await this.menus.assertOwned(userId, id);
    await this.menus.delete(id);
  }
}
