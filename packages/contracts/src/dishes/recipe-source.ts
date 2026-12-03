import { z } from 'zod';
import { Course, NamedRef, RefType } from '../cookbook/index.js';

const SourceUrl = z
  .string()
  .trim()
  .max(2000)
  .pipe(z.url({ protocol: /^https?$/, error: 'Use a full http(s) link' }));

export const ReadRecipeSourceQuery = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('url'), url: SourceUrl }),
  z.object({ kind: z.literal('text'), text: z.string().trim().min(20).max(50_000) }),
]);
export type ReadRecipeSourceQuery = z.infer<typeof ReadRecipeSourceQuery>;

/** One ingredient of a read recipe: `match` is what the cook already has, otherwise it is new and `newType` says what to create. */
export const DraftIngredient = z.object({
  name: z.string(),
  quantity: z.number().positive().nullable(),
  unit: z.string().nullable(),
  note: z.string().nullable(),
  match: NamedRef.nullable(),
  newType: RefType,
  /** It is commonly both bought ready-made and made at home (bread, stock, pesto): the cook should decide. */
  isEitherWay: z.boolean(),
  /** A pantry staple most cooks always have (salt, oil, flour). */
  isStaple: z.boolean(),
});
export type DraftIngredient = z.infer<typeof DraftIngredient>;

export const RecipeDraft = z.object({
  name: z.string(),
  description: z.string().nullable(),
  servings: z.number().int().positive().nullable(),
  course: Course.nullable(),
  instructions: z.string(),
  ingredients: z.array(DraftIngredient),
});
export type RecipeDraft = z.infer<typeof RecipeDraft>;
