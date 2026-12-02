import { Inject } from '@nestjs/common';
import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { and, eq } from 'drizzle-orm';
import type { PublicMenu } from '@mangia/contracts/menus';
import { DB, type Db } from '../../../../shared/db/db.module.js';
import { menus } from '../../../../shared/db/schema.js';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { MenuLayoutReader } from '../../menu-layout.reader.js';

export class GetPublicMenu extends Query<PublicMenu> {
  constructor(readonly slug: string) {
    super();
  }
}

@QueryHandler(GetPublicMenu)
export class GetPublicMenuHandler implements IQueryHandler<GetPublicMenu, PublicMenu> {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly layouts: MenuLayoutReader,
  ) {}

  async execute({ slug }: GetPublicMenu): Promise<PublicMenu> {
    const [menu] = await this.db
      .select({ id: menus.id, name: menus.name, description: menus.description })
      .from(menus)
      .where(and(eq(menus.publicSlug, slug), eq(menus.isPublic, true)));
    if (!menu) throw new NotFoundError('Menu');
    const layout = await this.layouts.read(menu.id);
    return {
      name: menu.name,
      description: menu.description,
      sections: layout.sections.filter((section) => section.dishes.length > 0).map(({ name, dishes }) => ({ name, dishes })),
      unsectioned: layout.unsectioned,
    };
  }
}
