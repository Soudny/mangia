import { z } from 'zod';
import { Id, IsoDate } from '../common/index.js';
import { Ean, LinkedProduct } from '../ingredients/linked-products.js';

/** How happy the cook was with a dish: 1 to 5 stars, in quarters. */
export const RATING_MIN = 1;
export const RATING_MAX = 5;
export const RATING_STEP = 0.25;

export const Rating = z
  .number()
  .min(RATING_MIN)
  .max(RATING_MAX)
  .refine((rating) => Number.isInteger(rating / RATING_STEP), { error: 'Rate in quarter stars' });

export const Notes = z
  .string()
  .trim()
  .max(5000)
  .nullish()
  .transform((value) => (value === undefined || value === '' ? null : value));

/** How a store product worked in a dish: well, okay, or one to avoid in it and find an alternative for. */
export const PRODUCT_VERDICTS = ['good', 'okay', 'avoid'] as const;
export const ProductVerdict = z.enum(PRODUCT_VERDICTS);
export type ProductVerdict = z.infer<typeof ProductVerdict>;

/** The store product used for one of the dish's ingredients, and how it worked, if the cook said. */
export const UsedProduct = z.object({
  ingredientId: Id,
  ean: Ean,
  label: z.string().trim().min(1).max(200),
  verdict: ProductVerdict.nullable(),
});
export type UsedProduct = z.infer<typeof UsedProduct>;

/** The cook's review of a dish they cooked in a plan: how happy they were, notes, and the products they used. */
export const SaveDishReviewCommand = z.object({
  rating: Rating.nullable(),
  notes: Notes,
  products: z
    .array(UsedProduct)
    .max(100)
    .refine((products) => new Set(products.map((product) => product.ingredientId)).size === products.length, {
      error: 'One product per ingredient',
    }),
});
export type SaveDishReviewCommand = z.infer<typeof SaveDishReviewCommand>;

export const PlanDishParams = z.object({ id: Id, dishId: Id });
export type PlanDishParams = z.infer<typeof PlanDishParams>;

/** A product with how it worked in a dish. */
export const JudgedProduct = z.object({ ean: z.string(), label: z.string(), verdict: ProductVerdict.nullable() });
export type JudgedProduct = z.infer<typeof JudgedProduct>;

/** An ingredient a planned dish uses, with the products it can be bought as and the one used for this cook. */
export const ReviewIngredient = z.object({
  ingredientId: Id,
  name: z.string(),
  /** Its linked products, the preferred one first. */
  linked: z.array(LinkedProduct),
  /** The product used this time, if the cook said. */
  used: JudgedProduct.nullable(),
  /** How products worked for it in this dish before, the latest word on each. */
  earlier: z.array(JudgedProduct),
});
export type ReviewIngredient = z.infer<typeof ReviewIngredient>;

/** One dish of a cooking plan to review: the version cooked, the review so far, and its ingredients. */
export const PlanDishReview = z.object({
  dishId: Id,
  dishName: z.string(),
  versionName: z.string().nullable(),
  isReviewed: z.boolean(),
  rating: z.number().nullable(),
  notes: z.string().nullable(),
  ingredients: z.array(ReviewIngredient),
});
export type PlanDishReview = z.infer<typeof PlanDishReview>;

export const PlanReviews = z.object({ dishes: z.array(PlanDishReview) });
export type PlanReviews = z.infer<typeof PlanReviews>;

/** A product used for one of a dish's ingredients in a review. */
export const ReviewedProduct = JudgedProduct.extend({ ingredientId: Id, ingredientName: z.string() });
export type ReviewedProduct = z.infer<typeof ReviewedProduct>;

/** A time the dish was cooked and reviewed. */
export const DishReview = z.object({
  id: Id,
  cookedAt: IsoDate,
  versionId: Id,
  versionName: z.string(),
  rating: z.number().nullable(),
  notes: z.string().nullable(),
  /** The cooking plan it was cooked in, while that plan is kept. */
  plan: z.object({ id: Id, name: z.string() }).nullable(),
  products: z.array(ReviewedProduct),
});
export type DishReview = z.infer<typeof DishReview>;
