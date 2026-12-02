import { ValidationError } from '../../../shared/errors/app-error.js';

export function assertEachChoiceLoggedOnce(choices: readonly { slotName: string }[]): void {
  const slotNames = new Set<string>();
  for (const { slotName } of choices) {
    const key = slotName.toLowerCase();
    if (slotNames.has(key)) throw new ValidationError('choice_logged_twice', 'Each choice can only be logged once');
    slotNames.add(key);
  }
}

export function assertCooksShareDish(dishIds: readonly number[]): void {
  if (new Set(dishIds).size > 1) throw new ValidationError('cooks_must_share_dish', 'Both cooks must be of the same dish');
}
