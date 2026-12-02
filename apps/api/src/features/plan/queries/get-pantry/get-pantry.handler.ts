import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { PantryDetails } from '@mangia/contracts/plan';
import { PantryRepository } from '../../pantry.repository.js';

export class GetPantry extends Query<PantryDetails> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(GetPantry)
export class GetPantryHandler implements IQueryHandler<GetPantry, PantryDetails> {
  constructor(private readonly pantries: PantryRepository) {}

  async execute({ userId }: GetPantry): Promise<PantryDetails> {
    const pantry = await this.pantries.load(userId);
    return { ingredientIds: [...pantry.ingredientIds], componentIds: [...pantry.componentIds] };
  }
}
