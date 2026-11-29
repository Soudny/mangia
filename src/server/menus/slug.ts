import { randomInt } from 'node:crypto';

/** No 0/o, 1/i/l: nothing that is easy to misread from a printed link. */
export const SLUG_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
export const SLUG_LENGTH = 10;

/** An unguessable public menu slug: 10 random characters (~49 bits). */
export function newSlug(random: (max: number) => number = randomInt): string {
  let slug = '';
  for (let i = 0; i < SLUG_LENGTH; i++) slug += SLUG_ALPHABET[random(SLUG_ALPHABET.length)];
  return slug;
}

export function isSlug(value: string): boolean {
  return value.length === SLUG_LENGTH && [...value].every((c) => SLUG_ALPHABET.includes(c));
}
