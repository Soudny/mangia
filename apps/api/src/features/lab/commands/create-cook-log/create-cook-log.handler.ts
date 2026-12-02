import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { CreatedId } from '@mangia/contracts/common';
import type { Ref } from '@mangia/contracts/cookbook';
import type { CreateCookLogCommand } from '@mangia/contracts/lab';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import { assertEachChoiceLoggedOnce } from '../../domain/cook-log-rules.js';
import { LabRepository } from '../../lab.repository.js';

export class CreateCookLog extends Command<CreatedId> {
  constructor(
    readonly userId: string,
    readonly input: CreateCookLogCommand,
  ) {
    super();
  }
}

const UNKNOWN_NAME = '?';

@CommandHandler(CreateCookLog)
export class CreateCookLogHandler implements ICommandHandler<CreateCookLog, CreatedId> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly lab: LabRepository,
  ) {}

  async execute({ userId, input }: CreateCookLog): Promise<CreatedId> {
    await this.ownership.version(userId, input.versionId);
    assertEachChoiceLoggedOnce(input.choices);
    const refs = input.choices.map((choice) => choice.ref);
    await this.ownership.refs(userId, refs);
    const names = await this.lab.findRefNames(userId, refs);
    const nameOf = (ref: Ref) => (ref.type === 'ingredient' ? names.ingredients : names.components).get(ref.id) ?? UNKNOWN_NAME;
    const id = await this.lab.insertCookLog({
      userId,
      versionId: input.versionId,
      cookedAt: input.cookedAt,
      rating: input.rating,
      notes: input.notes,
      choices: input.choices.map(({ slotName, ref }) => ({ slotName, ref: { ...ref, name: nameOf(ref) } })),
    });
    return { id };
  }
}
