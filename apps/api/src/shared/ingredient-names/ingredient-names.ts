import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, desc, eq, isNull, or, sql } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { ingredients } from '../db/schema.js';
import { IngredientTranslator, type KnownName } from './ingredient-translator.js';

const BATCH = 50;

/** The name an ingredient is known by: the database makes sure it has at least one. */
const knownName = ({ nameHr, nameEn }: { nameHr: string | null; nameEn: string | null }): KnownName =>
  nameHr === null ? { name: nameEn ?? '', lang: 'en' } : { name: nameHr, lang: 'hr' };

/**
 * Fills in what an ingredient was added without: its Croatian or English name, when it is known by only one of them,
 * and where in the store it is found.
 */
@Injectable()
export class IngredientNames {
  private readonly logger = new Logger(IngredientNames.name);

  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly translator: IngredientTranslator,
  ) {}

  /**
   * Completes up to a batch of one cook's ingredients (everyone's without `userId`), the newest first; answers how many
   * got something filled in.
   */
  async fillMissing(userId?: string): Promise<number> {
    if (!this.translator.isConfigured) return 0;
    const missing = await this.db
      .select({ id: ingredients.id, nameHr: ingredients.nameHr, nameEn: ingredients.nameEn })
      .from(ingredients)
      .where(
        and(
          or(isNull(ingredients.nameHr), isNull(ingredients.nameEn), isNull(ingredients.category)),
          userId ? eq(ingredients.userId, userId) : undefined,
        ),
      )
      .orderBy(desc(ingredients.id))
      .limit(BATCH);
    if (missing.length === 0) return 0;
    const translated = await this.translator.translate(missing.map(knownName));
    let filled = 0;
    await this.db.transaction(async (tx) => {
      for (const [index, row] of missing.entries()) {
        const names = translated[index];
        if (!names) continue;
        if (names.category === null && row.nameHr !== null && row.nameEn !== null) continue;
        // What is known stays, a category the cook picked meanwhile included; only what is missing is filled in.
        await tx
          .update(ingredients)
          .set({
            nameHr: row.nameHr ?? names.hr,
            nameEn: row.nameEn ?? names.en,
            category: sql`coalesce(${ingredients.category}, ${names.category})`,
          })
          .where(eq(ingredients.id, row.id));
        filled++;
      }
    });
    return filled;
  }

  /** Like `fillMissing`, for after a cook adds ingredients: a failure is logged, and the sweeper tries again later. */
  async fillMissingQuietly(userId: string): Promise<void> {
    await this.fillMissing(userId).catch((error: unknown) => {
      this.logger.warn(`Naming and sorting ingredients failed: ${error instanceof Error ? error.message : String(error)}`);
    });
  }
}
