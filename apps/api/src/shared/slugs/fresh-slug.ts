import { findPgError } from '../errors/pg-errors.js';
import { newSlug } from './new-slug.js';

const UNIQUE_VIOLATION = '23505';
const SLUG_RETRIES = 3;

/** Runs `write` with a new random slug, again with another when that one is taken (a unique violation). */
export async function withFreshSlug<T>(write: (slug: string) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await write(newSlug());
    } catch (error) {
      if (attempt >= SLUG_RETRIES || findPgError(error)?.code !== UNIQUE_VIOLATION) throw error;
    }
  }
}
