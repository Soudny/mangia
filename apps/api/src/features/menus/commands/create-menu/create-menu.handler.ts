import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { CreateMenuCommand } from '@mangia/contracts/menus';
import { MenusRepository } from '../../menus.repository.js';

export class CreateMenu extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateMenuCommand,
  ) {
    super();
  }
}

@CommandHandler(CreateMenu)
export class CreateMenuHandler implements ICommandHandler<CreateMenu, CreatedId> {
  constructor(private readonly menus: MenusRepository) {}

  async execute({ userId, input }: CreateMenu): Promise<CreatedId> {
    const id = await this.menus.insert({ userId, name: input.name, description: input.description });
    return { id };
  }
}
