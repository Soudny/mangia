import { z } from 'zod';
import { Course, NamedRef, RefType } from '../cookbook/index.js';

const SourceUrl = z
  .string()
  .trim()
  .max(2000)
  .pipe(z.url({ protocol: /^https?$/, error: 'Use a full http(s) link' }));

/** The languages the cook can use the app in, and so name ingredients in. */
export const CookLanguage = z.enum(['hr', 'en']);
export type CookLanguage = z.infer<typeof CookLanguage>;

/** `language` is the app's language: new ingredients are named in it when the cook has none yet to go by. */
export const ReadRecipeSourceQuery = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('url'), url: SourceUrl, language: CookLanguage.optional() }),
  z.object({ kind: z.literal('text'), text: z.string().trim().min(20).max(50_000), language: CookLanguage.optional() }),
]);
export type ReadRecipeSourceQuery = z.infer<typeof ReadRecipeSourceQuery>;

/**
 * One ingredient of a read recipe: `match` is what the cook already has, otherwise it is new and `newType` says what to
 * create. `name` is in the cook's language; `sourceName` is how the recipe named it, when that differs.
 * `candidates` are things the cook has that it may be, for the cook to confirm.
 */
export const DraftIngredient = z.object({
  name: z.string(),
  sourceName: z.string().nullable(),
  quantity: z.number().positive().nullable(),
  unit: z.string().nullable(),
  note: z.string().nullable(),
  match: NamedRef.nullable(),
  candidates: z.array(NamedRef),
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
  /** The photo of the finished dish the source shows, saved when the dish is created. */
  imageUrl: z.string().nullable(),
  /** Numbered steps; a step's photo is at the end of its line (see `splitImages`). */
  instructions: z.string(),
  ingredients: z.array(DraftIngredient),
});
export type RecipeDraft = z.infer<typeof RecipeDraft>;
