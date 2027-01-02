import type { DishKind } from '@mangia/contracts/cookbook';

export const dishesPath = (kind: DishKind): string => (kind === 'component' ? '/dishes?kind=component' : '/dishes');

export const dishPath = (id: number): string => `/dishes/${String(id)}`;

/** How the cook starts a new dish: picking a way, reading a link or pasted recipe, then checking what was read (`check`). */
export const NEW_DISH_STARTS = ['choose', 'url', 'text', 'check'] as const;
export type NewDishStart = (typeof NEW_DISH_STARTS)[number];

export const toNewDishStart = (value: string | null): NewDishStart => NEW_DISH_STARTS.find((start) => start === value) ?? 'choose';

export const newDishPath = (kind: DishKind, start: NewDishStart = 'choose'): string => {
  const params = new URLSearchParams();
  if (kind === 'component') params.set('kind', kind);
  if (start !== 'choose') params.set('start', start);
  const query = params.toString();
  return query === '' ? '/dishes/new' : `/dishes/new?${query}`;
};
