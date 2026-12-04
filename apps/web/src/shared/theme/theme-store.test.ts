import { afterEach, describe, expect, it } from 'vitest';
import { currentTheme, resetTheme, setTheme, THEME_STORAGE_KEY } from './theme-store';

afterEach(() => {
  resetTheme();
});

describe('theme store', () => {
  it('starts light, and remembers dark once picked', () => {
    expect(currentTheme()).toBe('light');
    expect(document.documentElement.dataset.theme).toBeUndefined();

    setTheme('dark');

    expect(currentTheme()).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('forgets the choice when light is picked again or on reset', () => {
    setTheme('dark');
    setTheme('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();

    setTheme('dark');
    resetTheme();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});
