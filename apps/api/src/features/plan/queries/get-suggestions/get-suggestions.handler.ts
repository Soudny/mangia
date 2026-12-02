import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { GetSuggestionsQuery, Suggestions } from '@mangia/contracts/plan';
import { toDishSuggestion, toUnlockHint } from '../../domain/plan-views.js';
import { suggestDishes, unlockHints } from '../../domain/suggest.js';
import { PlanningInputsReader } from '../../planning-inputs.js';

export class GetSuggestions extends Query<Suggestions> {
  constructor(
    readonly userId: string,
    readonly query: GetSuggestionsQuery,
  ) {
    super();
  }
}

@QueryHandler(GetSuggestions)
export class GetSuggestionsHandler implements IQueryHandler<GetSuggestions, Suggestions> {
  constructor(private readonly inputs: PlanningInputsReader) {}

  async execute({ userId, query }: GetSuggestions): Promise<Suggestions> {
    const { graph, pantry, dishIds } = await this.inputs.load(userId, query.menuId);
    return {
      dishes: suggestDishes(graph, pantry, dishIds).map((dish) => toDishSuggestion(graph, dish)),
      hints: unlockHints(graph, pantry, dishIds).map((hint) => toUnlockHint(graph, hint)),
    };
  }
}
