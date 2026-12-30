import { z } from 'zod';
import { Course, NamedRef, RefType } from '../cookbook/index.js';

/** A link to a recipe page or a cooking video. */
export const SourceUrl = z
  .string()
  .trim()
  .max(2000)
  .pipe(z.url({ protocol: /^https?$/, error: 'Use a full http(s) link' }));

/** The languages the cook can use the app in, and so name ingredients in. */
export const CookLanguage = z.enum(['hr', 'en']);
export type CookLanguage = z.infer<typeof CookLanguage>;

const readingOptions = {
  /** The app's language: new ingredients are named in it when the cook has none yet to go by. */
  language: CookLanguage.optional(),
  /** What the cook wants done differently from the source, in their own words ("no cream, half the sugar"). */
  adjustments: z.string().trim().max(2000).optional(),
};

export const ReadRecipeSourceQuery = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('url'), url: SourceUrl, ...readingOptions }),
  z.object({ kind: z.literal('text'), text: z.string().trim().min(20).max(50_000), ...readingOptions }),
]);
export type ReadRecipeSourceQuery = z.infer<typeof ReadRecipeSourceQuery>;

/**
 * One ingredient of a read recipe: `match` is what the cook already has, otherwise it is new and `newType` says what to
 * create. `name` is in the cook's language; `sourceName` is how the recipe named it, when that differs.
 * `candidates` are things the cook has that it may be, for the cook to confirm.
 */
const draftIngredientFields = {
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
};

/** An ingredient of a component's own recipe in a read recipe. */
export const DraftRecipeIngredient = z.object(draftIngredientFields);
export type DraftRecipeIngredient = z.infer<typeof DraftRecipeIngredient>;

/**
 * The recipe of a part the read recipe makes separately (the dough of a pizza), which becomes a component of its
 * own when the cook creates it rather than using one they have.
 */
export const DraftComponentRecipe = z.object({
  servings: z.number().int().positive().nullable(),
  makeAheadMinutes: z.number().int().positive().nullable(),
  /** Numbered steps, with photos and waits at the end of their lines. */
  instructions: z.string(),
  ingredients: z.array(DraftRecipeIngredient),
});
export type DraftComponentRecipe = z.infer<typeof DraftComponentRecipe>;

export const DraftIngredient = DraftRecipeIngredient.extend({
  /** For a part the recipe shows how to make: its own recipe. */
  recipe: DraftComponentRecipe.nullable(),
});
export type DraftIngredient = z.infer<typeof DraftIngredient>;

export const RecipeDraft = z.object({
  name: z.string(),
  description: z.string().nullable(),
  servings: z.number().int().positive().nullable(),
  course: Course.nullable(),
  /** The photo of the finished dish the source shows, saved when the dish is created. */
  imageUrl: z.string().nullable(),
  /** Numbered steps; a step's photo and wait are at the end of its line (see `splitImages`, `splitWait`). */
  instructions: z.string(),
  /** How long before it is eaten it has to be made (chilled overnight, say), or null. */
  makeAheadMinutes: z.number().int().positive().nullable(),
  ingredients: z.array(DraftIngredient),
});
export type RecipeDraft = z.infer<typeof RecipeDraft>;
