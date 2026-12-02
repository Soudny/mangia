import { describe, expect, it } from 'vitest';
import { orderedDishes } from './guest-order.js';

describe('orderedDishes', () => {
  it('names each ordered dish from the menu, in order', () => {
    expect(
      orderedDishes(
        [2, 1],
        [
          { id: 1, name: 'Soup' },
          { id: 2, name: 'Pasta' },
        ],
      ),
    ).toEqual([
      { dishId: 2, dishName: 'Pasta' },
      { dishId: 1, dishName: 'Soup' },
    ]);
  });

  it('refuses dishes that are no longer on the menu', () => {
    expect(() => orderedDishes([1, 3], [{ id: 1, name: 'Soup' }])).toThrow(
      expect.objectContaining({ code: 'dishes_not_on_menu' }) as Error,
    );
  });
});
