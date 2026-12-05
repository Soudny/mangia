import { z } from 'zod';

export const Ean = z
  .string()
  .trim()
  .regex(/^\d{4,14}$/, 'Invalid barcode');

/** The most store products one ingredient can be linked to. */
export const MAX_LINKED_PRODUCTS = 10;

/** A store product an ingredient is bought as, by barcode, whichever store sells it. */
export const LinkedProduct = z.object({
  ean: Ean,
  label: z.string().trim().min(1).max(200),
});
export type LinkedProduct = z.infer<typeof LinkedProduct>;

/**
 * Sets the products an ingredient is bought as, in the cook's order: the first is the one they prefer, the others
 * are alternatives for when a store does not have it. Empty unlinks it.
 */
export const SetIngredientProductsCommand = z.object({
  products: z
    .array(LinkedProduct)
    .max(MAX_LINKED_PRODUCTS)
    .refine((products) => new Set(products.map((product) => product.ean)).size === products.length, {
      error: 'Link each product once',
    }),
});
export type SetIngredientProductsCommand = z.infer<typeof SetIngredientProductsCommand>;
