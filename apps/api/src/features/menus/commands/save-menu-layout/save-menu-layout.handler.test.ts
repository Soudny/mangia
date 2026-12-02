import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import type { MenusRepository } from '../../menus.repository.js';
import { SaveMenuLayout, SaveMenuLayoutHandler } from './save-menu-layout.handler.js';

const LAYOUT = {
  sections: [
    { id: 4, name: 'Starters', dishIds: [1] },
    { id: 9, name: 'Mains', dishIds: [2] },
  ],
  unsectioned: [3],
};

const setup = () => {
  const tx = { name: 'tx' };
  const db = { transaction: vi.fn((write: (executor: unknown) => Promise<void>) => write(tx)) };
  const menus = {
    assertOwned: vi.fn().mockResolvedValue(undefined),
    findDishKinds: vi.fn().mockResolvedValue([
      { id: 1, kind: 'dish' },
      { id: 2, kind: 'dish' },
      { id: 3, kind: 'dish' },
    ]),
    sectionIds: vi.fn().mockResolvedValue([4, 5]),
    clearItems: vi.fn().mockResolvedValue(undefined),
    deleteSections: vi.fn().mockResolvedValue(undefined),
    saveSection: vi.fn().mockImplementation((_tx: unknown, _menuId: number, section: { id?: number }) => Promise.resolve(section.id ?? 50)),
    insertItems: vi.fn().mockResolvedValue(undefined),
    touch: vi.fn().mockResolvedValue(undefined),
  };
  const handler = new SaveMenuLayoutHandler(db as unknown as Db, menus as unknown as MenusRepository);
  return { handler, tx, menus };
};

describe('SaveMenuLayoutHandler', () => {
  it('keeps known sections, creates new ones and drops the rest', async () => {
    const { handler, tx, menus } = setup();

    await handler.execute(new SaveMenuLayout('user-1', 10, LAYOUT));

    expect(menus.assertOwned).toHaveBeenCalledWith('user-1', 10);
    expect(menus.deleteSections).toHaveBeenCalledWith(tx, [5]);
    expect(menus.saveSection).toHaveBeenNthCalledWith(1, tx, 10, { id: 4, name: 'Starters', position: 0 });
    expect(menus.saveSection).toHaveBeenNthCalledWith(2, tx, 10, { id: undefined, name: 'Mains', position: 1 });
    expect(menus.insertItems).toHaveBeenCalledWith(tx, [
      { menuId: 10, sectionId: 4, dishId: 1, position: 0 },
      { menuId: 10, sectionId: 50, dishId: 2, position: 0 },
      { menuId: 10, sectionId: null, dishId: 3, position: 0 },
    ]);
    expect(menus.touch).toHaveBeenCalledWith(tx, 10);
  });

  it('refuses components on a menu', async () => {
    const { handler, menus } = setup();
    menus.findDishKinds.mockResolvedValue([
      { id: 1, kind: 'dish' },
      { id: 2, kind: 'component' },
      { id: 3, kind: 'dish' },
    ]);

    await expect(handler.execute(new SaveMenuLayout('user-1', 10, LAYOUT))).rejects.toMatchObject({ code: 'only_dishes_on_menus' });
    expect(menus.clearItems).not.toHaveBeenCalled();
  });

  it('skips the dish check for an empty menu', async () => {
    const { handler, menus } = setup();

    await handler.execute(new SaveMenuLayout('user-1', 10, { sections: [], unsectioned: [] }));

    expect(menus.findDishKinds).not.toHaveBeenCalled();
    expect(menus.insertItems).toHaveBeenCalledWith(expect.anything(), []);
  });
});
