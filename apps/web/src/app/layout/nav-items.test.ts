import { describe, expect, it } from 'vitest';
import { NAV_GROUPS, navGroupFor } from './nav-items';

describe('navGroupFor', () => {
  it('finds the section of a page and of the pages under it', () => {
    expect(navGroupFor('/plans')?.label).toBe('nav.groups.cook');
    expect(navGroupFor('/plans/3')?.label).toBe('nav.groups.cook');
    expect(navGroupFor('/orders')?.label).toBe('nav.groups.guests');
  });

  it('puts a dish’s lab with the recipes', () => {
    expect(navGroupFor('/lab/4')).toBe(navGroupFor('/dishes'));
  });

  it('does not match a path that only starts with the same letters', () => {
    expect(navGroupFor('/cookbook')).toBeNull();
    expect(navGroupFor('/')).toBeNull();
  });

  it('gives every section a page to open', () => {
    expect(NAV_GROUPS.every((group) => group.entries.length > 0)).toBe(true);
  });
});
