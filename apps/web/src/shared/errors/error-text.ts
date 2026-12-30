import type { ErrorCode, StillUsedBy } from '@mangia/contracts/common';
import { ApiError } from '../api/api-client';
import type { MessageKey, TFunction } from '../i18n/translate';

const MESSAGES: Record<ErrorCode, MessageKey> = {
  invalid_input: 'serverErrors.invalidInput',
  unauthorized: 'serverErrors.signIn',
  not_found: 'serverErrors.notFound',
  already_exists: 'serverErrors.alreadyExists',
  still_used: 'serverErrors.stillUsed',
  recipe_loop: 'serverErrors.loop',
  unknown_reference: 'serverErrors.unknownRef',
  needs_one_version: 'serverErrors.needOneVersion',
  main_version_must_stay_active: 'serverErrors.mainActive',
  main_version_cannot_be_deleted: 'serverErrors.mainNoDelete',
  cooks_must_share_dish: 'serverErrors.sameDish',
  choice_logged_twice: 'serverErrors.choiceOnce',
  only_dishes_on_menus: 'serverErrors.onlyDishes',
  dishes_not_on_menu: 'serverErrors.notOnMenu',
  too_many_orders: 'serverErrors.tooManyOrders',
  prices_not_set_up: 'serverErrors.pricesNotSetUp',
  prices_unavailable: 'serverErrors.pricesUnavailable',
  recipe_import_not_set_up: 'serverErrors.recipeImportNotSetUp',
  recipe_import_unavailable: 'serverErrors.recipeImportUnavailable',
  recipe_not_found: 'serverErrors.recipeNotFound',
  recipe_not_changed: 'serverErrors.recipeNotChanged',
  only_components_store_bought: 'serverErrors.onlyComponentsStoreBought',
  no_store_bought: 'serverErrors.noStoreBought',
  images_not_set_up: 'serverErrors.imagesNotSetUp',
  images_unavailable: 'serverErrors.imagesUnavailable',
  image_unreadable: 'serverErrors.imageUnreadable',
  internal: 'common.somethingWrong',
};

const THINGS: Record<StillUsedBy, MessageKey> = {
  ingredient: 'things.ingredient',
  dish: 'things.dish',
  version: 'things.version',
  recipe: 'things.recipe',
  choice: 'things.choice',
  cook_log: 'things.cookLog',
  matchup: 'things.matchup',
  menu: 'things.menu',
  order: 'things.order',
};

const isThing = (value: string | undefined): value is StillUsedBy => value !== undefined && value in THINGS;

function apiErrorText(error: ApiError, t: TFunction): string {
  const thing = error.params.thing;
  if (error.code === 'still_used' && isThing(thing)) return t('serverErrors.stillUsedBy', { thing: t(THINGS[thing]) });
  if (error.code === 'recipe_not_found' && error.params.reason) return t('serverErrors.recipeNotFoundBecause', error.params);
  if (error.code === 'recipe_not_changed' && error.params.reason) return error.params.reason;
  return t(MESSAGES[error.code], error.params);
}

export function errorText(error: unknown, t: TFunction): string {
  return error instanceof ApiError ? apiErrorText(error, t) : t('common.somethingWrong');
}
