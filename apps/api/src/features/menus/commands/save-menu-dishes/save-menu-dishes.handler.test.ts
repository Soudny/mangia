import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import type { MenusRepository } from '../../menus.repository.js';
import { SaveMenuDishes, SaveMenuDishesHandler } from './save-menu-dishes.handler.js';

const setup = () => {
  const tx = { name: 'tx' };
  const db = { transaction: vi.fn((write: (executor: unknown) => Promise<void>) => write(tx)) };
  const menus = {
    assertOwned: vi.fn().mockResolvedValue(undefined),
    findDishKinds: vi.fn().mockResolvedValue([
      { id: 1, kind: 'dish' },
      { id: 2, kind: 'dish' },
    ]),
    clearItems: vi.fn().mockResolvedValue(undefined),
    insertItems: vi.fn().mockResolvedValue(undefined),
    touch: vi.fn().mockResolvedValue(undefined),
  };
  const handler = new SaveMenuDishesHandler(db as unknown as Db, menus as unknown as MenusRepository);
  return { handler, tx, menus };
};

describe('SaveMenuDishesHandler', () => {
  it('replaces the dishes in the given order', async () => {
    const { handler, tx, menus } = setup();

    await handler.execute(new SaveMenuDishes('user-1', 10, { dishIds: [2, 1] }));

    expect(menus.assertOwned).toHaveBeenCalledWith('user-1', 10);
    expect(menus.clearItems).toHaveBeenCalledWith(tx, 10);
    expect(menus.insertItems).toHaveBeenCalledWith(tx, [
      { menuId: 10, dishId: 2, position: 0 },
      { menuId: 10, dishId: 1, position: 1 },
    ]);
    expect(menus.touch).toHaveBeenCalledWith(tx, 10);
  });

  it('refuses components on a menu', async () => {
    const { handler, menus } = setup();
    menus.findDishKinds.mockResolvedValue([
      { id: 1, kind: 'dish' },
      { id: 2, kind: 'component' },
    ]);

    await expect(handler.execute(new SaveMenuDishes('user-1', 10, { dishIds: [1, 2] }))).rejects.toMatchObject({
      code: 'only_dishes_on_menus',
    });
    expect(menus.clearItems).not.toHaveBeenCalled();
  });

  it('skips the dish check for an empty menu', async () => {
    const { handler, menus } = setup();

    await handler.execute(new SaveMenuDishes('user-1', 10, { dishIds: [] }));

    expect(menus.findDishKinds).not.toHaveBeenCalled();
    expect(menus.insertItems).toHaveBeenCalledWith(expect.anything(), []);
  });
});
