import { Injectable } from '@nestjs/common';
import type { LineInput } from '@mangia/contracts/dishes';
import type { DbExecutor } from '../../shared/db/db.module.js';
import { DishesRepository } from './dishes.repository.js';
import { assertAllStoreBought, buyInstead } from './domain/store-bought.js';
import { VersionsRepository } from './versions.repository.js';

export type VariationToCreate = {
  userId: string;
  dishId: number;
  original: { id: number; name: string };
  /** What to call it; one left blank is named and numbered after the original. */
  name: string;
  instructions: string;
  servings: number | null;
  makeAheadMinutes: number | null;
  /** Its lines when they differ from the original's, which it has otherwise. */
  lines: readonly LineInput[] | null;
  /** Components it buys instead of making. */
  storeBoughtFor: readonly number[];
};

/** Writes a variation: a new experimental version of a dish, copied from another. */
@Injectable()
export class VariationWriter {
  constructor(
    private readonly versions: VersionsRepository,
    private readonly dishes: DishesRepository,
  ) {}

  async create(tx: DbExecutor, variation: VariationToCreate): Promise<{ id: number }> {
    const { userId, dishId, original, name, instructions, servings, makeAheadMinutes, storeBoughtFor } = variation;
    const storeBought = await this.dishes.storeBoughtOf(tx, userId, storeBoughtFor);
    assertAllStoreBought(storeBoughtFor, storeBought);
    const versionCount = await this.versions.countForDish(tx, dishId);
    const id = await this.versions.insert(tx, {
      dishId,
      parentVersionId: original.id,
      name: name === '' ? `${original.name} #${String(versionCount + 1)}` : name,
      instructions,
      servings,
      makeAheadMinutes,
      status: 'experimental',
    });
    const lines = variation.lines ?? (await this.versions.readLines(tx, original.id));
    await this.versions.insertLines(tx, id, buyInstead(lines, storeBought));
    return { id };
  }
}
