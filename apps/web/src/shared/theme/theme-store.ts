/**
 * The colour theme: light unless the cook picks dark. Dark is remembered in this browser (index.html applies it
 * before the first paint); light is the default, so picking it again forgets the choice, and so does signing out.
 */
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'mangia.theme';

const THEME_COLORS: Record<Theme, string> = { light: '#f3f5f2', dark: '#141a17' };

const listeners = new Set<() => void>();

const storedTheme = (): Theme => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

let current: Theme = storedTheme();

function apply(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'dark') root.dataset.theme = 'dark';
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
}

function remember(theme: Theme): void {
  try {
    if (theme === 'dark') localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    else localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Storage may be off: the theme then lasts until the page is reloaded.
  }
}

export const currentTheme = (): Theme => current;

export function setTheme(theme: Theme): void {
  current = theme;
  remember(theme);
  apply(theme);
  for (const listener of listeners) listener();
}

/** Back to light and forgets the choice: for signing out, so the next cook on this browser starts in light. */
export const resetTheme = (): void => {
  setTheme('light');
};

export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
