import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../../shared/errors/app-error.js';
import { assertDishesCanGoOnMenu, keptSectionIds, layoutDishIds, menuItemRows } from './menu-layout.js';

const layout = {
  sections: [
    { id: 4, name: 'Starters', dishIds: [1, 2] },
    { name: 'Mains', dishIds: [3] },
    { id: 99, name: 'Desserts', dishIds: [] },
  ],
  unsectioned: [5],
};

describe('menu layout rules', () => {
  it('lists every dish on the layout', () => {
    expect(layoutDishIds(layout)).toEqual([5, 1, 2, 3]);
  });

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

  it('keeps only sections that already exist on the menu', () => {
    expect(keptSectionIds([4, 7], layout)).toEqual(new Set([4]));
  });

  it('numbers dishes within their section and outside sections', () => {
    expect(menuItemRows(10, [4, 8, 99], layout)).toEqual([
      { menuId: 10, sectionId: 4, dishId: 1, position: 0 },
      { menuId: 10, sectionId: 4, dishId: 2, position: 1 },
      { menuId: 10, sectionId: 8, dishId: 3, position: 0 },
      { menuId: 10, sectionId: null, dishId: 5, position: 0 },
    ]);
  });
});
