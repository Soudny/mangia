import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../../shared/errors/app-error.js';
import { assertDishesCanGoOnMenu, menuItemRows } from './menu-dishes.js';

describe('menu dishes rules', () => {
  it('accepts only known dishes of kind dish', () => {
    expect(() => {
      assertDishesCanGoOnMenu([1, 2], [{ id: 1, kind: 'dish' }]);
    }).toThrow(expect.objectContaining({ code: 'unknown_reference' }) as Error);
    expect(() => {
      assertDishesCanGoOnMenu(
        [1, 2],
        [
          { id: 1, kind: 'dish' },
          { id: 2, kind: 'component' },
        ],
      );
    }).toThrow(ValidationError);
    expect(() => {
      assertDishesCanGoOnMenu([1], [{ id: 1, kind: 'dish' }]);
    }).not.toThrow();
  });

  it('numbers dishes in the order given', () => {
    expect(menuItemRows(10, [3, 1])).toEqual([
      { menuId: 10, dishId: 3, position: 0 },
      { menuId: 10, dishId: 1, position: 1 },
    ]);
  });
});
