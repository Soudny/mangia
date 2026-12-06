import { randomInt } from 'node:crypto';

export const SLUG_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
export const SLUG_LENGTH = 10;

export function newSlug(random: (max: number) => number = randomInt): string {
  let slug = '';
  for (let index = 0; index < SLUG_LENGTH; index++) slug += SLUG_ALPHABET.charAt(random(SLUG_ALPHABET.length));
  return slug;
}
