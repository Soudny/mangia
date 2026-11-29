import { BadRequestException, Inject, NotFoundException } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { and, eq, inArray } from 'drizzle-orm';
import type { MenuInput, MenuLayout, MenuPatch } from '../../shared/menus.js';
import { findPgError } from '../common/pg-errors.js';
import { DB, type Db } from '../db/db.module.js';
import { dishes, menuItems, menus, menuSections } from '../db/schema.js';
import { newSlug } from './slug.js';

/** Retries on the (astronomically unlikely) slug collision. */
async function withFreshSlug<T>(fn: (slug: string) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn(newSlug());
    } catch (err) {
      if (attempt < 3 && findPgError(err)?.code === '23505') continue;
      throw err;
    }
  }
}

async function ownedMenu(db: Db, userId: string, menuId: number) {
  const [menu] = await db.select().from(menus).where(and(eq(menus.id, menuId), eq(menus.userId, userId)));
  if (!menu) throw new NotFoundException('Menu not found');
  return menu;
}

export class CreateMenuCommand extends Command<{ id: number }> {
  constructor(
    readonly userId: string,
    readonly input: MenuInput,
  ) {
    super();
  }
}

@CommandHandler(CreateMenuCommand)
export class CreateMenuHandler implements ICommandHandler<CreateMenuCommand, { id: number }> {
  constructor(@Inject(DB) private readonly db: Db) {}

  execute({ userId, input }: CreateMenuCommand) {
    return withFreshSlug(async (publicSlug) => {
      const [row] = await this.db
        .insert(menus)
        .values({ userId, name: input.name, description: input.description, publicSlug })
        .returning({ id: menus.id });
      return row!;
    });
  }
}

export class UpdateMenuCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly menuId: number,
    readonly patch: MenuPatch,
  ) {
    super();
  }
}

@CommandHandler(UpdateMenuCommand)
export class UpdateMenuHandler implements ICommandHandler<UpdateMenuCommand, void> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, menuId, patch }: UpdateMenuCommand) {
    await ownedMenu(this.db, userId, menuId);
    if (Object.keys(patch).length === 0) return;
    await this.db.update(menus).set(patch).where(eq(menus.id, menuId));
  }
}

export class DeleteMenuCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly menuId: number,
  ) {
    super();
  }
}

@CommandHandler(DeleteMenuCommand)
export class DeleteMenuHandler implements ICommandHandler<DeleteMenuCommand, void> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, menuId }: DeleteMenuCommand) {
    await ownedMenu(this.db, userId, menuId);
    await this.db.delete(menus).where(eq(menus.id, menuId));
  }
}

/** "Make a new link": replaces the slug, which retires old links and QR codes. */
export class RegenerateMenuLinkCommand extends Command<{ publicSlug: string }> {
  constructor(
    readonly userId: string,
    readonly menuId: number,
  ) {
    super();
  }
}

@CommandHandler(RegenerateMenuLinkCommand)
export class RegenerateMenuLinkHandler implements ICommandHandler<RegenerateMenuLinkCommand, { publicSlug: string }> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, menuId }: RegenerateMenuLinkCommand) {
    await ownedMenu(this.db, userId, menuId);
    return withFreshSlug(async (publicSlug) => {
      await this.db.update(menus).set({ publicSlug }).where(eq(menus.id, menuId));
      return { publicSlug };
    });
  }
}

/** Replaces the menu's sections and dishes in one go. Only the user's dishes (not components) are allowed. */
export class SaveMenuLayoutCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly menuId: number,
    readonly layout: MenuLayout,
  ) {
    super();
  }
}

@CommandHandler(SaveMenuLayoutCommand)
export class SaveMenuLayoutHandler implements ICommandHandler<SaveMenuLayoutCommand, void> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, menuId, layout }: SaveMenuLayoutCommand) {
    await ownedMenu(this.db, userId, menuId);
    const dishIds = [...layout.unsectioned, ...layout.sections.flatMap((s) => s.dishIds)];
    if (dishIds.length) {
      const found = await this.db
        .select({ id: dishes.id, kind: dishes.kind })
        .from(dishes)
        .where(and(eq(dishes.userId, userId), inArray(dishes.id, dishIds)));
      if (found.length !== dishIds.length) throw new BadRequestException('Unknown dish');
      if (found.some((d) => d.kind !== 'dish')) throw new BadRequestException('Only dishes can go on menus, not components');
    }

    await this.db.transaction(async (tx) => {
      const existing = await tx.select({ id: menuSections.id }).from(menuSections).where(eq(menuSections.menuId, menuId));
      const existingIds = new Set(existing.map((s) => s.id));
      const keep = new Set(layout.sections.map((s) => s.id).filter((id): id is number => id !== undefined && existingIds.has(id)));

      await tx.delete(menuItems).where(eq(menuItems.menuId, menuId));
      const removed = [...existingIds].filter((id) => !keep.has(id));
      if (removed.length) await tx.delete(menuSections).where(inArray(menuSections.id, removed));

      const items: (typeof menuItems.$inferInsert)[] = [];
      for (const [position, section] of layout.sections.entries()) {
        let sectionId: number;
        if (section.id !== undefined && keep.has(section.id)) {
          sectionId = section.id;
          await tx.update(menuSections).set({ name: section.name, position }).where(eq(menuSections.id, sectionId));
        } else {
          const [created] = await tx.insert(menuSections).values({ menuId, name: section.name, position }).returning({ id: menuSections.id });
          sectionId = created!.id;
        }
        section.dishIds.forEach((dishId, i) => items.push({ menuId, sectionId, dishId, position: i }));
      }
      layout.unsectioned.forEach((dishId, i) => items.push({ menuId, sectionId: null, dishId, position: i }));
      if (items.length) await tx.insert(menuItems).values(items);
      await tx.update(menus).set({ updatedAt: new Date() }).where(eq(menus.id, menuId));
    });
  }
}
