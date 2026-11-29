import { Inject, NotFoundException } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, asc, count, eq, sql } from 'drizzle-orm';
import type { MenuDetail, MenuDish, MenuSummary, PublicMenu } from '../../shared/menus.js';
import { DB, type Db } from '../db/db.module.js';
import { dishes, guestOrders, menuItems, menus, menuSections } from '../db/schema.js';

/** Sections and dishes of a menu, in order. */
async function loadLayout(db: Db, menuId: number) {
  const [sections, items] = await Promise.all([
    db.select().from(menuSections).where(eq(menuSections.menuId, menuId)).orderBy(asc(menuSections.position)),
    db
      .select({ sectionId: menuItems.sectionId, id: dishes.id, name: dishes.name, description: dishes.description })
      .from(menuItems)
      .innerJoin(dishes, eq(dishes.id, menuItems.dishId))
      .where(eq(menuItems.menuId, menuId))
      .orderBy(asc(menuItems.position)),
  ]);
  const dish = (i: (typeof items)[number]): MenuDish => ({ id: i.id, name: i.name, description: i.description });
  return {
    sections: sections.map((s) => ({ id: s.id, name: s.name, dishes: items.filter((i) => i.sectionId === s.id).map(dish) })),
    unsectioned: items.filter((i) => i.sectionId === null).map(dish),
  };
}

export class ListMenusQuery extends Query<MenuSummary[]> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(ListMenusQuery)
export class ListMenusHandler implements IQueryHandler<ListMenusQuery, MenuSummary[]> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId }: ListMenusQuery): Promise<MenuSummary[]> {
    const [rows, dishCounts, orderCounts] = await Promise.all([
      this.db.select().from(menus).where(eq(menus.userId, userId)).orderBy(asc(sql`lower(${menus.name})`)),
      this.db
        .select({ menuId: menuItems.menuId, n: count() })
        .from(menuItems)
        .innerJoin(menus, eq(menus.id, menuItems.menuId))
        .where(eq(menus.userId, userId))
        .groupBy(menuItems.menuId),
      this.db
        .select({ menuId: guestOrders.menuId, n: count() })
        .from(guestOrders)
        .innerJoin(menus, eq(menus.id, guestOrders.menuId))
        .where(and(eq(menus.userId, userId), eq(guestOrders.status, 'new')))
        .groupBy(guestOrders.menuId),
    ]);
    const dishN = new Map(dishCounts.map((c) => [c.menuId, c.n]));
    const orderN = new Map(orderCounts.map((c) => [c.menuId, c.n]));
    return rows.map((m) => ({
      id: m.id,
      name: m.name,
      description: m.description,
      isPublic: m.isPublic,
      publicSlug: m.publicSlug,
      dishCount: dishN.get(m.id) ?? 0,
      newOrderCount: orderN.get(m.id) ?? 0,
    }));
  }
}

export class GetMenuQuery extends Query<MenuDetail> {
  constructor(
    readonly userId: string,
    readonly menuId: number,
  ) {
    super();
  }
}

@QueryHandler(GetMenuQuery)
export class GetMenuHandler implements IQueryHandler<GetMenuQuery, MenuDetail> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ userId, menuId }: GetMenuQuery): Promise<MenuDetail> {
    const [menu] = await this.db.select().from(menus).where(and(eq(menus.id, menuId), eq(menus.userId, userId)));
    if (!menu) throw new NotFoundException('Menu not found');
    const [layout, [orders]] = await Promise.all([
      loadLayout(this.db, menuId),
      this.db.select({ n: count() }).from(guestOrders).where(and(eq(guestOrders.menuId, menuId), eq(guestOrders.status, 'new'))),
    ]);
    return {
      id: menu.id,
      name: menu.name,
      description: menu.description,
      isPublic: menu.isPublic,
      publicSlug: menu.publicSlug,
      dishCount: layout.unsectioned.length + layout.sections.reduce((n, s) => n + s.dishes.length, 0),
      newOrderCount: orders?.n ?? 0,
      ...layout,
    };
  }
}

/** The public menu by slug, only while the menu is visible. */
export class GetPublicMenuQuery extends Query<PublicMenu> {
  constructor(readonly slug: string) {
    super();
  }
}

@QueryHandler(GetPublicMenuQuery)
export class GetPublicMenuHandler implements IQueryHandler<GetPublicMenuQuery, PublicMenu> {
  constructor(@Inject(DB) private readonly db: Db) {}

  async execute({ slug }: GetPublicMenuQuery): Promise<PublicMenu> {
    const [menu] = await this.db.select().from(menus).where(and(eq(menus.publicSlug, slug), eq(menus.isPublic, true)));
    if (!menu) throw new NotFoundException('This menu is not available');
    const layout = await loadLayout(this.db, menu.id);
    return {
      name: menu.name,
      description: menu.description,
      sections: layout.sections.filter((s) => s.dishes.length > 0).map(({ name, dishes }) => ({ name, dishes })),
      unsectioned: layout.unsectioned,
    };
  }
}
