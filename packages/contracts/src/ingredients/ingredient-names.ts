import { z } from 'zod';
import type { Lang } from '../common/index.js';

export const IngredientName = z.string().trim().min(1).max(100);

/** An ingredient's Croatian and English names: at least one is known, and the other is null until translated. */
export type NamedIngredient = { nameHr?: string | null; nameEn?: string | null };

/** The ingredient's name in `lang`, or in the other language while it is not translated. */
export function ingredientName({ nameHr, nameEn }: NamedIngredient, lang: Lang): string {
  const name = lang === 'en' ? (nameEn ?? nameHr) : (nameHr ?? nameEn);
  return name ?? '';
}

/**
 * Every different name an ingredient goes by, Croatian first: in a Croatian store it is the likelier label
 * ("Kikiriki maslac", then "Peanut butter").
 */
export function ingredientNames({ nameHr, nameEn }: NamedIngredient): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const candidate of [nameHr, nameEn]) {
    const trimmed = candidate?.trim() ?? '';
    const key = trimmed.toLocaleLowerCase('hr');
    if (trimmed === '' || seen.has(key)) continue;
    seen.add(key);
    names.push(trimmed);
  }
  return names;
}
