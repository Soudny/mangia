import { or, sql, type SQL } from 'drizzle-orm';
import type { Lang } from '@mangia/contracts/common';
import { ingredients } from '../db/schema.js';
import { requestLang } from '../http/request-lang.js';

/** An ingredient's name in `lang` (the request's), or in the other language while it is not translated. */
export const ingredientNameSql = (lang: Lang = requestLang()): SQL<string> =>
  lang === 'en'
    ? sql<string>`coalesce(${ingredients.nameEn}, ${ingredients.nameHr})`
    : sql<string>`coalesce(${ingredients.nameHr}, ${ingredients.nameEn})`;

/** Ingredients going by `name` in either language, ignoring case. */
export const ingredientNamedSql = (name: string): SQL | undefined =>
  or(sql`lower(${ingredients.nameHr}) = lower(${name})`, sql`lower(${ingredients.nameEn}) = lower(${name})`);

/** The columns that hold a name given in `lang` (the request's): the cook names an ingredient in their language. */
export const nameInLang = (name: string, lang: Lang = requestLang()): { nameHr: string } | { nameEn: string } =>
  lang === 'en' ? { nameEn: name } : { nameHr: name };
