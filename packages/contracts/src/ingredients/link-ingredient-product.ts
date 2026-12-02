import { z } from 'zod';

export const Ean = z
  .string()
  .trim()
  .regex(/^\d{4,14}$/, 'Invalid barcode');

export const LinkIngredientProductCommand = z.object({
  ean: Ean,
  label: z.string().trim().min(1).max(200),
});
export type LinkIngredientProductCommand = z.infer<typeof LinkIngredientProductCommand>;
