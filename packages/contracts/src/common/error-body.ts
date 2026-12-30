import { z } from 'zod';

export const ERROR_CODES = [
  'invalid_input',
  'unauthorized',
  'not_found',
  'already_exists',
  'still_used',
  'recipe_loop',
  'unknown_reference',
  'needs_one_version',
  'main_version_must_stay_active',
  'main_version_cannot_be_deleted',
  'cooks_must_share_dish',
  'choice_logged_twice',
  'only_dishes_on_menus',
  'dishes_not_on_menu',
  'too_many_orders',
  'prices_not_set_up',
  'prices_unavailable',
  'recipe_import_not_set_up',
  'recipe_import_unavailable',
  'recipe_not_found',
  'recipe_not_changed',
  'only_components_store_bought',
  'no_store_bought',
  'images_not_set_up',
  'images_unavailable',
  'image_unreadable',
  'internal',
] as const;
export const ErrorCode = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof ErrorCode>;

export const STILL_USED_BY = ['ingredient', 'dish', 'version', 'recipe', 'choice', 'cook_log', 'matchup', 'menu', 'order'] as const;
export const StillUsedBy = z.enum(STILL_USED_BY);
export type StillUsedBy = z.infer<typeof StillUsedBy>;

export const ValidationIssue = z.object({ path: z.string(), message: z.string() });
export type ValidationIssue = z.infer<typeof ValidationIssue>;

export const ApiErrorBody = z.object({
  code: ErrorCode,
  message: z.string(),
  params: z.record(z.string(), z.string()).optional(),
  issues: z.array(ValidationIssue).optional(),
});
export type ApiErrorBody = z.infer<typeof ApiErrorBody>;
