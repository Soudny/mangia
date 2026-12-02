import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import { NotFoundError, TooManyRequestsError, ValidationError } from '../../../../shared/errors/app-error.js';
import type { OrderThrottle } from '../../order-throttle.js';
import type { OrdersRepository } from '../../orders.repository.js';
import { PlaceGuestOrder, PlaceGuestOrderHandler } from './place-guest-order.handler.js';

const ORDER = { guestName: 'Ana', note: null, dishIds: [2, 1] };

const setup = () => {
  const tx = { name: 'tx' };
  const db = { transaction: vi.fn((write: (executor: unknown) => Promise<void>) => write(tx)) };
  const orders = {
    publicMenuId: vi.fn().mockResolvedValue(10),
    dishesOnMenu: vi.fn().mockResolvedValue([
      { id: 1, name: 'Soup' },
      { id: 2, name: 'Pasta' },
    ]),
    insert: vi.fn().mockResolvedValue(77),
    insertItems: vi.fn().mockResolvedValue(undefined),
  };
  const throttle = { hit: vi.fn().mockReturnValue(true) };
  const handler = new PlaceGuestOrderHandler(
    db as unknown as Db,
    orders as unknown as OrdersRepository,
    throttle as unknown as OrderThrottle,
  );
  return { handler, tx, orders, throttle };
};

describe('PlaceGuestOrderHandler', () => {
  it('stores the order with the dish names it had when ordered', async () => {
    const { handler, tx, orders, throttle } = setup();

    await handler.execute(new PlaceGuestOrder('abcdefghjk', '1.2.3.4', ORDER));

    expect(throttle.hit).toHaveBeenCalledWith('1.2.3.4');
    expect(orders.insert).toHaveBeenCalledWith(tx, { menuId: 10, guestName: 'Ana', note: null });
    expect(orders.insertItems).toHaveBeenCalledWith(tx, 77, [
      { dishId: 2, dishName: 'Pasta' },
      { dishId: 1, dishName: 'Soup' },
    ]);
  });

  it('refuses a hidden or unknown menu before counting the attempt', async () => {
    const { handler, orders, throttle } = setup();
    orders.publicMenuId.mockRejectedValue(new NotFoundError('Menu'));

    await expect(handler.execute(new PlaceGuestOrder('abcdefghjk', '1.2.3.4', ORDER))).rejects.toBeInstanceOf(NotFoundError);
    expect(throttle.hit).not.toHaveBeenCalled();
  });

  it('refuses when the guest ordered too often', async () => {
    const { handler, orders, throttle } = setup();
    throttle.hit.mockReturnValue(false);

    await expect(handler.execute(new PlaceGuestOrder('abcdefghjk', '1.2.3.4', ORDER))).rejects.toMatchObject({ code: 'too_many_orders' });
    await expect(handler.execute(new PlaceGuestOrder('abcdefghjk', '1.2.3.4', ORDER))).rejects.toBeInstanceOf(TooManyRequestsError);
    expect(orders.insert).not.toHaveBeenCalled();
  });

  it('refuses dishes that left the menu', async () => {
    const { handler, orders } = setup();
    orders.dishesOnMenu.mockResolvedValue([{ id: 1, name: 'Soup' }]);

    await expect(handler.execute(new PlaceGuestOrder('abcdefghjk', '1.2.3.4', ORDER))).rejects.toBeInstanceOf(ValidationError);
    expect(orders.insert).not.toHaveBeenCalled();
  });
});
