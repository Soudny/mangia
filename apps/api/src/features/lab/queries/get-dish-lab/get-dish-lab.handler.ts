import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { DishLabDetails, IngredientVerdicts } from '@mangia/contracts/lab';
import { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { JudgedRow } from '../../../../shared/product-verdicts/latest-verdicts.js';
import { ProductVerdictsRepository } from '../../../../shared/product-verdicts/product-verdicts.repository.js';
import { LabRepository } from '../../lab.repository.js';

export class GetDishLab extends Query<DishLabDetails> {
  constructor(
    readonly userId: string,
    readonly dishId: number,
  ) {
    super();
  }
}

/** Groups the latest word on each product by the ingredient it was used for, named as the reviews name it. */
export function verdictsByIngredient(rows: readonly JudgedRow[], names: ReadonlyMap<number, string>): IngredientVerdicts[] {
  const byIngredient = new Map<number, IngredientVerdicts>();
  for (const { ingredientId, ean, label, verdict, cookedAt } of rows) {
    const group = byIngredient.get(ingredientId) ?? { ingredientId, ingredientName: names.get(ingredientId) ?? '?', products: [] };
    group.products.push({ ean, label, verdict, cookedAt });
    byIngredient.set(ingredientId, group);
  }
  return [...byIngredient.values()].sort((a, b) => a.ingredientName.localeCompare(b.ingredientName));
}

/** A dish's lab: the reviews of each time it was cooked, and how store products worked in it. */
@QueryHandler(GetDishLab)
export class GetDishLabHandler implements IQueryHandler<GetDishLab, DishLabDetails> {
  constructor(
    private readonly ownership: CookbookOwnership,
    private readonly lab: LabRepository,
    private readonly verdicts: ProductVerdictsRepository,
  ) {}

  async execute({ userId, dishId }: GetDishLab): Promise<DishLabDetails> {
    const dish = await this.ownership.dish(userId, dishId);
    const [reviews, judged] = await Promise.all([this.lab.reviewsOf(userId, dishId), this.verdicts.forDishes(userId, [dishId])]);
    const names = new Map(
      reviews.flatMap((review) => review.products.map((product) => [product.ingredientId, product.ingredientName] as const)),
    );
    return { dishId: dish.id, dishName: dish.name, reviews, verdicts: verdictsByIngredient(judged, names) };
  }
}
