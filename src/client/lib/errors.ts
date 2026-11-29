import type { MessageKey, TFunction } from '../i18n/i18n';
import { ApiError } from './api';

/** Server messages (English) mapped to translated catalog keys. */
const EXACT: Record<string, MessageKey> = {
  'This is still used by something else': 'serverErrors.stillUsed',
  'That already exists': 'serverErrors.alreadyExists',
  'Invalid input': 'serverErrors.invalidInput',
  'A recipe needs at least one version': 'serverErrors.needOneVersion',
  'Both cooks must be of the same dish': 'serverErrors.sameDish',
  'Each choice can only be logged once': 'serverErrors.choiceOnce',
  'Only dishes can go on menus, not components': 'serverErrors.onlyDishes',
  'Some dishes are no longer on this menu': 'serverErrors.notOnMenu',
  'The main version must stay active': 'serverErrors.mainActive',
  "The main version can't be deleted. Make another version the main one first.": 'serverErrors.mainNoDelete',
  'Too many orders. Please wait a few minutes.': 'serverErrors.tooManyOrders',
  'Unknown ingredient': 'serverErrors.unknownRef',
  'Unknown component': 'serverErrors.unknownRef',
  'Unknown dish': 'serverErrors.unknownRef',
  'Please sign in': 'serverErrors.signIn',
  'Price lookup is not set up': 'serverErrors.pricesNotSetUp',
  'Store prices are unavailable right now': 'serverErrors.pricesUnavailable',
};

const THINGS: Record<string, MessageKey> = {
  'an ingredient': 'things.ingredient',
  'a dish': 'things.dish',
  'a recipe version': 'things.version',
  'a recipe': 'things.recipe',
  'a recipe choice': 'things.choice',
  'a cook log': 'things.cookLog',
  'a matchup': 'things.matchup',
  'a menu': 'things.menu',
  'an order': 'things.order',
  'the pantry': 'things.pantry',
};

/** Translates a server message; unknown messages pass through unchanged. */
export function translateServerMessage(message: string, t: TFunction): string {
  const exact = EXACT[message];
  if (exact) return t(exact);
  const stillUsed = /^This is still used by (.+)$/.exec(message);
  if (stillUsed) {
    const thing = THINGS[stillUsed[1]!];
    return thing ? t('serverErrors.stillUsedBy', { thing: t(thing) }) : t('serverErrors.stillUsed');
  }
  const loop = /^This would make the recipe contain itself: (.+)$/.exec(message);
  if (loop) return t('serverErrors.loop', { path: loop[1]! });
  if (/not found$/i.test(message)) return t('serverErrors.notFound');
  return message;
}

/** The server's readable message for an API error, translated, or a generic fallback. */
export function errorMessage(err: unknown, t: TFunction): string {
  if (err instanceof ApiError && err.status < 500 && err.message) return translateServerMessage(err.message, t);
  return t('common.somethingWrong');
}
