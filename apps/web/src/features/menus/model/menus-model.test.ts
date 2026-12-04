import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/api-client';
import type { DishListItem } from '@mangia/contracts/dishes';
import { guestOrderErrorKey } from './guest-order-error';
import { addDish, dishesNotOnMenu, menuGroups, moveWithinCourse, removeDish } from './menu-dishes';
import { orderActions } from './order-statuses';
import { publicMenuUrl, qrFileName } from './share-link';

const dish = (id: number, course: DishListItem['course']) => ({
  id,
  name: `Dish ${String(id)}`,
  description: null,
  course,
  imageId: null,
  leadMinutes: 0,
});

const saved = [dish(1, 'main'), dish(2, 'antipasto'), dish(3, null), dish(4, 'main')];
const dishIds = [1, 2, 3, 4];

describe('menu dishes', () => {
  it('groups dishes by course in menu order, the course a dish has now winning', () => {
    const groups = menuGroups(dishIds, saved, [{ ...dish(3, 'dessert'), name: 'Tiramisu' } as DishListItem]);
    expect(groups.map((group) => [group.course, group.items.map((item) => item.name)])).toEqual([
      ['antipasto', ['Dish 2']],
      ['main', ['Dish 1', 'Dish 4']],
      ['dessert', ['Tiramisu']],
    ]);
  });

  it('moves a dish past its neighbour of the same course only', () => {
    const groups = menuGroups(dishIds, saved, []);
    expect(moveWithinCourse(dishIds, groups, 4, -1)).toEqual([4, 2, 3, 1]);
    expect(moveWithinCourse(dishIds, groups, 1, -1)).toEqual(dishIds);
  });

  it('adds, removes and offers only dishes not on the menu yet', () => {
    expect(addDish([1], 5)).toEqual([1, 5]);
    expect(addDish([1], 1)).toEqual([1]);
    expect(removeDish([1, 5], 1)).toEqual([5]);
    const dishes = [1, 5].map((id) => ({ id, name: `Dish ${String(id)}` }) as DishListItem);
    expect(dishesNotOnMenu([1, 2], dishes).map((item) => item.id)).toEqual([5]);
  });
});

describe('orderActions', () => {
  it('offers the next steps for each status', () => {
    expect(orderActions('new').map((action) => action.status)).toEqual(['seen', 'done']);
    expect(orderActions('seen').map((action) => action.status)).toEqual(['done', 'new']);
    expect(orderActions('done').map((action) => action.status)).toEqual(['new']);
  });
});

describe('share link', () => {
  it('builds the public link and a safe QR file name', () => {
    expect(publicMenuUrl('abcdefghjk', 'https://mangia.test')).toBe('https://mangia.test/m/abcdefghjk');
    expect(qrFileName('Nedjeljni ručak!')).toBe('nedjeljni-ručak--qr.svg');
    expect(qrFileName('')).toBe('menu-qr.svg');
  });
});

describe('guestOrderErrorKey', () => {
  it('explains the throttle and falls back to a generic failure', () => {
    expect(guestOrderErrorKey(new ApiError(429, { code: 'too_many_orders', message: '' }))).toBe('guest.tooMany');
    expect(guestOrderErrorKey(new Error('offline'))).toBe('guest.failed');
  });
});
