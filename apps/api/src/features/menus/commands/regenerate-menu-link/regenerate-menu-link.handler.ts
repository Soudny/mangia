import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { MenusRepository } from '../../menus.repository.js';

export class RegenerateMenuLink extends Command<void> {
  constructor(
    readonly userId: string,
    readonly id: number,
  ) {
    super();
  }
}

@CommandHandler(RegenerateMenuLink)
export class RegenerateMenuLinkHandler implements ICommandHandler<RegenerateMenuLink, void> {
  constructor(private readonly menus: MenusRepository) {}

  async execute({ userId, id }: RegenerateMenuLink): Promise<void> {
    await this.menus.assertOwned(userId, id);
    await this.menus.replaceSlug(id);
  }
}
