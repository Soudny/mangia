import type { JudgedProduct, PlanDishReview, ReviewIngredient } from '@mangia/contracts/lab';
import type { CookbookGraph } from '../../../shared/cookbook-graph/graph.js';
import type { JudgedRow } from '../../../shared/product-verdicts/latest-verdicts.js';
import type { PlanReviewRow } from '../plan-reviews.repository.js';
import { mainVersionOf } from './resolve.js';
import { shoppingNeeds } from './shopping-needs.js';

/** A planned dish, read against the cookbook with each dish cooked as its planned version. */
export type ReviewedDish = { dishId: number; name: string; portions: number };

/** The ingredients a dish uses, its components' included, by id. */
export const dishIngredientIds = (graph: CookbookGraph, dish: ReviewedDish): number[] => [...shoppingNeeds(graph, [dish]).needs.keys()];

/** The version the dish is cooked as in the plan. */
export const cookedVersionId = (graph: CookbookGraph, dishId: number): number | null => graph.dishes.get(dishId)?.mainVersionId ?? null;

const judged = ({ ean, label, verdict }: JudgedProduct): JudgedProduct => ({ ean, label, verdict });

function reviewIngredients(graph: CookbookGraph, dish: ReviewedDish, review: PlanReviewRow | undefined, earlier: readonly JudgedRow[]) {
  return dishIngredientIds(graph, dish)
    .flatMap((ingredientId): ReviewIngredient[] => {
      const ingredient = graph.ingredients.get(ingredientId);
      if (!ingredient) return [];
      const used = review?.products.find((product) => product.ingredientId === ingredientId);
      return [
        {
          ingredientId,
          name: ingredient.name,
          linked: ingredient.products,
          used: used ? judged(used) : null,
          earlier: earlier.filter((row) => row.dishId === dish.dishId && row.ingredientId === ingredientId).map(judged),
        },
      ];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Each dish of a plan to review: the version cooked, what the cook said of it, and what they said before. */
export function toPlanReviews(
  graph: CookbookGraph,
  planned: readonly ReviewedDish[],
  reviews: readonly PlanReviewRow[],
  earlier: readonly JudgedRow[],
): PlanDishReview[] {
  return planned.map((dish) => {
    const version = mainVersionOf(graph, graph.dishes.get(dish.dishId));
    const review = reviews.find((row) => row.versionId === version?.id);
    return {
      dishId: dish.dishId,
      dishName: dish.name,
      versionName: version?.name ?? null,
      isReviewed: review !== undefined,
      rating: review?.rating ?? null,
      notes: review?.notes ?? null,
      ingredients: reviewIngredients(graph, dish, review, earlier),
    };
  });
}
