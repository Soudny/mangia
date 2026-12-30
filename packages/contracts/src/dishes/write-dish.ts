import { z } from 'zod';
import { Id, optionalText } from '../common/index.js';
import { Course, DishKind } from '../cookbook/index.js';
import { ImageId, ImageSource } from '../images/index.js';
import { NewDishLine } from './line.js';
import { SourceUrl } from './recipe-source.js';
import { AheadMinutes } from './timing.js';

const DishTitle = z.string().trim().min(1).max(120);

export const CreateDishCommand = z.object({
  name: DishTitle,
  description: optionalText(1000),
  kind: DishKind.default('dish'),
  course: Course.nullish().transform((course) => course ?? null),
  versionName: DishTitle.default('Original'),
  instructions: z.string().max(20_000).optional(),
  servings: z.coerce.number().int().positive().max(1000).nullish(),
  /** How long before it is eaten or used it has to be made. */
  makeAheadMinutes: AheadMinutes.nullish().transform((minutes) => minutes ?? null),
  lines: z.array(NewDishLine).max(100).default([]),
  /** The dish's photo. A linked one, like those in the instructions, is saved when the dish is created. */
  image: ImageSource.nullish().transform((image) => image ?? null),
  /** The link the dish was read from: its starting point. */
  sourceUrl: SourceUrl.nullish().transform((url) => url ?? null),
});
export type CreateDishCommand = z.infer<typeof CreateDishCommand>;

export const UpdateDishCommand = z.object({
  name: DishTitle.optional(),
  description: optionalText(1000).optional(),
  course: Course.nullable().optional(),
  /** Components only: the ingredient to buy instead of making it, or null for none. */
  storeBoughtIngredientId: Id.nullable().optional(),
  /** Components only: whether it can be made in advance and frozen. */
  canFreeze: z.boolean().optional(),
  /** The dish's photo, or null for none. */
  imageId: ImageId.nullable().optional(),
});
export type UpdateDishCommand = z.infer<typeof UpdateDishCommand>;

/** Why the cook deletes a dish, if they say: they are reminded of it when they read its link again. */
export const DeleteDishCommand = z
  .object({ reason: optionalText(1000) })
  .optional()
  .transform((command) => ({ reason: command?.reason ?? null }));
export type DeleteDishCommand = z.output<typeof DeleteDishCommand>;

export const ListDishesQuery = z.object({ kind: DishKind.optional() });
export type ListDishesQuery = z.infer<typeof ListDishesQuery>;
