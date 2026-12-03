import { z } from 'zod';
import { Id, optionalText } from '../common/index.js';
import { Course, DishKind } from '../cookbook/index.js';
import { NewDishLine } from './line.js';

const DishTitle = z.string().trim().min(1).max(120);

export const CreateDishCommand = z.object({
  name: DishTitle,
  description: optionalText(1000),
  kind: DishKind.default('dish'),
  course: Course.nullish().transform((course) => course ?? null),
  versionName: DishTitle.default('Original'),
  instructions: z.string().max(20_000).optional(),
  servings: z.coerce.number().int().positive().max(1000).nullish(),
  lines: z.array(NewDishLine).max(100).default([]),
});
export type CreateDishCommand = z.infer<typeof CreateDishCommand>;

export const UpdateDishCommand = z.object({
  name: DishTitle.optional(),
  description: optionalText(1000).optional(),
  course: Course.nullable().optional(),
  /** Components only: the ingredient to buy instead of making it, or null for none. */
  storeBoughtIngredientId: Id.nullable().optional(),
});
export type UpdateDishCommand = z.infer<typeof UpdateDishCommand>;

export const ListDishesQuery = z.object({ kind: DishKind.optional() });
export type ListDishesQuery = z.infer<typeof ListDishesQuery>;
