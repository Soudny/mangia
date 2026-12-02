import { cookLogs, dishes, variants } from '../../shared/db/schema.js';

export const cookLogColumns = {
  id: cookLogs.id,
  dishId: dishes.id,
  dishName: dishes.name,
  versionId: variants.id,
  versionName: variants.name,
  cookedAt: cookLogs.cookedAt,
  rating: cookLogs.rating,
  notes: cookLogs.notes,
  choices: cookLogs.choices,
};
