import { z } from 'zod';
import { Id, uniqueIds } from '../common/index.js';

export const SetPantryCommand = z.object({
  ingredientIds: uniqueIds(5000),
  componentIds: uniqueIds(5000),
});
export type SetPantryCommand = z.infer<typeof SetPantryCommand>;

export const PantryDetails = z.object({ ingredientIds: z.array(Id), componentIds: z.array(Id) });
export type PantryDetails = z.infer<typeof PantryDetails>;
