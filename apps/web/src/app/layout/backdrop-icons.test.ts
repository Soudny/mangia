import { describe, expect, it } from 'vitest';
import { backdropIconFor } from './backdrop-icons';

describe('backdropIconFor', () => {
  it('gives a page and the pages under it the same icon', () => {
    expect(backdropIconFor('/dishes')).not.toBeNull();
    expect(backdropIconFor('/dishes/12')).toBe(backdropIconFor('/dishes'));
    expect(backdropIconFor('/plans/3')).toBe(backdropIconFor('/plans'));
  });

  it('gives each main page its own icon', () => {
    const pages = ['/cook', '/plans', '/dishes', '/ingredients', '/menus', '/orders', '/prices', '/stores'];
    expect(new Set(pages.map(backdropIconFor)).size).toBe(pages.length);
  });

  it('does not match a path that only starts with the same letters', () => {
    expect(backdropIconFor('/cookbook')).toBeNull();
    expect(backdropIconFor('/')).toBeNull();
  });
});
