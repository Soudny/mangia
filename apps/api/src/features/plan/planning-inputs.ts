import { Inject, Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { CookbookGraphRepository } from '../../shared/cookbook-graph/cookbook-graph.repository.js';
import type { CookbookGraph } from '../../shared/cookbook-graph/graph.js';
import { DB, type Db } from '../../shared/db/db.module.js';
import { menuItems, menus } from '../../shared/db/schema.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { candidateDishIds } from './domain/candidate-dishes.js';
import type { Pantry } from './domain/resolve.js';
import { PantryRepository } from './pantry.repository.js';

export type PlanningInputs = { graph: CookbookGraph; pantry: Pantry; dishIds: number[] };

@Injectable()
export class PlanningInputsReader {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly graphs: CookbookGraphRepository,
    private readonly pantries: PantryRepository,
  ) {}

  async load(userId: string, menuId?: number): Promise<PlanningInputs> {
    const [graph, pantry, onMenu] = await Promise.all([
      this.graphs.load(userId),
      this.pantries.load(userId),
      menuId === undefined ? undefined : this.dishIdsOnMenu(userId, menuId),
    ]);
    return { graph, pantry, dishIds: candidateDishIds(graph, onMenu) };
  }

  private async dishIdsOnMenu(userId: string, menuId: number): Promise<Set<number>> {
    const [menu] = await this.db
      .select({ id: menus.id })
      .from(menus)
      .where(and(eq(menus.id, menuId), eq(menus.userId, userId)));
    if (!menu) throw new NotFoundError('Menu');
    const rows = await this.db.select({ dishId: menuItems.dishId }).from(menuItems).where(eq(menuItems.menuId, menuId));
    return new Set(rows.map((row) => row.dishId));
  }
}
