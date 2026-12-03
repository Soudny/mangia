import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { MenuSuggestion, SuggestMenuQuery } from '@mangia/contracts/plan';
import { toMenuSuggestion } from '../../domain/plan-views.js';
import { NOTHING_ON_HAND } from '../../domain/resolve.js';
import { suggestMenu } from '../../domain/suggest.js';
import { PlanningInputsReader } from '../../planning-inputs.js';

export class SuggestMenu extends Query<MenuSuggestion> {
  constructor(
    readonly userId: string,
    readonly query: SuggestMenuQuery,
  ) {
    super();
  }
}

@QueryHandler(SuggestMenu)
export class SuggestMenuHandler implements IQueryHandler<SuggestMenu, MenuSuggestion> {
  constructor(private readonly inputs: PlanningInputsReader) {}

  async execute({ userId, query }: SuggestMenu): Promise<MenuSuggestion> {
    const { graph, dishIds } = await this.inputs.load(userId, query.menuId);
    return toMenuSuggestion(graph, suggestMenu(graph, NOTHING_ON_HAND, dishIds, query.n));
  }
}
