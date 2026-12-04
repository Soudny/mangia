import { z } from 'zod';

export const IngredientName = z.string().trim().min(1).max(100);

/** An ingredient's own name and its Croatian and English names, any of which may be missing or the same. */
export type NamedIngredient = { name: string; nameHr?: string | null; nameEn?: string | null };

/** Every different name an ingredient goes by, its own first: "Kikiriki maslac" and "Peanut butter". */
export function ingredientNames({ name, nameHr, nameEn }: NamedIngredient): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const candidate of [name, nameHr, nameEn]) {
    const trimmed = candidate?.trim() ?? '';
    const key = trimmed.toLocaleLowerCase('hr');
    if (trimmed === '' || seen.has(key)) continue;
    seen.add(key);
    names.push(trimmed);
  }
  return names;
}
