import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, asc, eq, isNull, or } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { ingredients } from '../db/schema.js';
import { IngredientTranslator } from './ingredient-translator.js';

const BATCH = 100;

/** Fills in the Croatian and English names of ingredients that do not have them yet. */
@Injectable()
export class IngredientNames {
  private readonly logger = new Logger(IngredientNames.name);

  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly translator: IngredientTranslator,
  ) {}

  /** Translates up to a batch of one cook's untranslated ingredients (everyone's without `userId`); answers how many. */
  async fillMissing(userId?: string): Promise<number> {
    if (!this.translator.isConfigured) return 0;
    const missing = await this.db
      .select({ id: ingredients.id, name: ingredients.name, nameHr: ingredients.nameHr, nameEn: ingredients.nameEn })
      .from(ingredients)
      .where(and(or(isNull(ingredients.nameHr), isNull(ingredients.nameEn)), userId ? eq(ingredients.userId, userId) : undefined))
      .orderBy(asc(ingredients.id))
      .limit(BATCH);
    if (missing.length === 0) return 0;
    const translated = await this.translator.translate(missing.map((row) => row.name));
    await this.db.transaction(async (tx) => {
      for (const [index, row] of missing.entries()) {
        const names = translated[index];
        if (!names) continue;
        // A name the cook gave stays; only the missing one is filled in.
        await tx
          .update(ingredients)
          .set({ nameHr: row.nameHr ?? names.hr, nameEn: row.nameEn ?? names.en })
          .where(eq(ingredients.id, row.id));
      }
    });
    return missing.length;
  }

  /** Like `fillMissing`, for after a cook adds ingredients: a failure is logged, and the sweeper tries again later. */
  async fillMissingQuietly(userId: string): Promise<void> {
    await this.fillMissing(userId).catch((error: unknown) => {
      this.logger.warn(`Translating ingredient names failed: ${error instanceof Error ? error.message : String(error)}`);
    });
  }
}
