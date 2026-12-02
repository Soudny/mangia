import type { DishKind } from '@mangia/contracts/cookbook';

export const dishesPath = (kind: DishKind): string => (kind === 'component' ? '/dishes?kind=component' : '/dishes');

export const dishPath = (id: number): string => `/dishes/${String(id)}`;
