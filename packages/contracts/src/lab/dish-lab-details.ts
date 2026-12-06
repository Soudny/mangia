import { z } from 'zod';
import { Id, IsoDate } from '../common/index.js';
import { DishReview, JudgedProduct } from './review.js';

/** How the products used for one ingredient worked in the dish: the latest word on each. */
export const IngredientVerdicts = z.object({
  ingredientId: Id,
  ingredientName: z.string(),
  products: z.array(JudgedProduct.extend({ cookedAt: IsoDate })),
});
export type IngredientVerdicts = z.infer<typeof IngredientVerdicts>;

/** A dish's lab: every time it was cooked and reviewed, newest first, and how store products worked in it. */
export const DishLabDetails = z.object({
  dishId: Id,
  dishName: z.string(),
  reviews: z.array(DishReview),
  verdicts: z.array(IngredientVerdicts),
});
export type DishLabDetails = z.infer<typeof DishLabDetails>;

export const DishLabParams = z.object({ dishId: Id });
export type DishLabParams = z.infer<typeof DishLabParams>;
