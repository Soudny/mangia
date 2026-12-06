import { z } from 'zod';
import { Id } from '../common/index.js';
import { Course, DishKind } from '../cookbook/index.js';
import { ImageId } from '../images/index.js';
import { LineView } from './line.js';

/** Turns a dish's public link on or off. */
export const SetDishSharingCommand = z.object({ isPublic: z.boolean() });
export type SetDishSharingCommand = z.infer<typeof SetDishSharingCommand>;

/** Whether anyone with the link can read the recipe, and the link's slug (null until it is first shared). */
export const DishSharing = z.object({ isPublic: z.boolean(), slug: z.string().nullable() });
export type DishSharing = z.infer<typeof DishSharing>;

/** One recipe as a shared page shows it: the dish's main version, or a component it uses. */
export const SharedRecipeVersion = z.object({
  servings: z.number().int().nullable(),
  makeAheadMinutes: z.number().int().nullable(),
  instructions: z.string(),
  lines: z.array(LineView),
});
export type SharedRecipeVersion = z.infer<typeof SharedRecipeVersion>;

/** A homemade component the recipe uses, with its own recipe; lines name it by its `id`. */
export const SharedComponent = SharedRecipeVersion.extend({ id: Id, name: z.string() });
export type SharedComponent = z.infer<typeof SharedComponent>;

/** A recipe anyone with its link can read: the dish, its main version, and every component it uses. */
export const SharedRecipe = z.object({
  name: z.string(),
  description: z.string().nullable(),
  kind: DishKind,
  course: Course.nullable(),
  imageId: ImageId.nullable(),
  sourceUrl: z.string().nullable(),
  /** The first name of the cook who shared it. */
  sharedBy: z.string().nullable(),
  /** The reader's own dish, when they are the cook who shared it; null for everyone else. */
  ownDishId: Id.nullable(),
  recipe: SharedRecipeVersion,
  components: z.array(SharedComponent),
});
export type SharedRecipe = z.infer<typeof SharedRecipe>;
