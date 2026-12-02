import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/api-client';
import type { DishListItem } from '@mangia/contracts/dishes';
import type { MenuDetails } from '@mangia/contracts/menus';
import { dishesNotOnMenu, toDraftLayout, toSaveLayoutCommand, UNSECTIONED } from './draft-layout';
import { guestOrderErrorKey } from './guest-order-error';
import { addSection, moveDish, moveDishToBucket, moveSection, removeSection } from './layout-moves';
import { orderActions } from './order-statuses';
import { publicMenuUrl, qrFileName } from './share-link';

const dish = (id: number, name = `Dish ${String(id)}`) => ({ id, name, description: null });

const menu: MenuDetails = {
  id: 1,
  name: 'Lunch',
  description: null,
  isPublic: true,
  publicSlug: 'abcdefghjk',
  dishCount: 4,
  newOrderCount: 0,
  sections: [
    { id: 7, name: 'Starters', dishes: [dish(1), dish(2)] },
    { id: 8, name: 'Mains', dishes: [dish(3)] },
  ],
  unsectioned: [dish(4)],
};

const layout = toDraftLayout(menu);

describe('draft layout', () => {
  it('round-trips a menu into the save command and names blank sections', () => {
    const blank = addSection(layout, 'new');
    expect(toSaveLayoutCommand(blank)).toEqual({
      sections: [
        { id: 7, name: 'Starters', dishIds: [1, 2] },
        { id: 8, name: 'Mains', dishIds: [3] },
        { id: undefined, name: '—', dishIds: [] },
      ],
      unsectioned: [4],
    });
  });

  it('offers only dishes that are not on the menu yet', () => {
    const dishes = [1, 5].map((id) => ({ id, name: `Dish ${String(id)}` }) as DishListItem);
    expect(dishesNotOnMenu(layout, dishes).map((item) => item.id)).toEqual([5]);
  });

  it('moves dishes within and between sections', () => {
    expect(moveDish(layout, 0, 0, 1).sections[0]?.dishIds).toEqual([2, 1]);
    const moved = moveDishToBucket(layout, 0, 1, UNSECTIONED);
    expect(moved.sections[0]?.dishIds).toEqual([2]);
    expect(moved.unsectioned).toEqual([4, 1]);
  });

  it('reorders sections and keeps the dishes of a removed one', () => {
    expect(moveSection(layout, 1, -1).sections.map((section) => section.id)).toEqual([8, 7]);
    const removed = removeSection(layout, 0);
    expect(removed.sections.map((section) => section.id)).toEqual([8]);
    expect(removed.unsectioned).toEqual([4, 1, 2]);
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
