import type { DishKind } from '@mangia/contracts/cookbook';
import type { OrderStatus } from '@mangia/contracts/menus';
import type { GetStorePlansQuery } from '@mangia/contracts/plan';

/** The signed-in cook. */
export const meKeys = {
  me: () => ['me'] as const,
};

export const ingredientKeys = {
  all: ['ingredients'] as const,
  list: () => [...ingredientKeys.all, 'list'] as const,
};

export const dishKeys = {
  all: ['dishes'] as const,
  list: (kind?: DishKind) => [...dishKeys.all, 'list', kind ?? 'all'] as const,
  detail: (id: number) => [...dishKeys.all, 'detail', id] as const,
  shared: (slug: string) => [...dishKeys.all, 'shared', slug] as const,
};

export const versionKeys = {
  all: ['versions'] as const,
  detail: (id: number) => [...versionKeys.all, 'detail', id] as const,
};

export const labKeys = {
  all: ['lab'] as const,
  dish: (dishId: number) => [...labKeys.all, 'dish', dishId] as const,
};

export const menuKeys = {
  all: ['menus'] as const,
  list: () => [...menuKeys.all, 'list'] as const,
  detail: (id: number) => [...menuKeys.all, 'detail', id] as const,
  public: (slug: string) => [...menuKeys.all, 'public', slug] as const,
};

export const orderKeys = {
  all: ['orders'] as const,
  list: (status?: OrderStatus) => [...orderKeys.all, 'list', status ?? 'all'] as const,
  newCount: () => [...orderKeys.all, 'new-count'] as const,
};

export const planKeys = {
  all: ['plan'] as const,
  suggestions: (menuId?: number) => [...planKeys.all, 'suggestions', menuId ?? 'all'] as const,
  menuSuggestion: (n: number, menuId?: number) => [...planKeys.all, 'menu-suggestion', n, menuId ?? 'all'] as const,
  cookingPlans: () => [...planKeys.all, 'cooking-plans'] as const,
  cookingPlan: (id: number) => [...planKeys.cookingPlans(), id] as const,
  storePlans: (id: number, query: GetStorePlansQuery) => [...planKeys.cookingPlan(id), 'store-plans', query] as const,
  itemOptions: (id: number, ingredientId: number) => [...planKeys.cookingPlan(id), 'item', ingredientId] as const,
  reviews: (id: number) => [...planKeys.cookingPlan(id), 'reviews'] as const,
};

export const priceKeys = {
  all: ['prices'] as const,
  status: () => [...priceKeys.all, 'status'] as const,
  search: (q: string, limit: number, also: readonly string[] = []) => [...priceKeys.all, 'search', q, limit, also] as const,
  chains: () => [...priceKeys.all, 'chains'] as const,
  images: (eans: readonly string[]) => [...priceKeys.all, 'images', eans] as const,
  product: (ean: string) => [...priceKeys.all, 'product', ean] as const,
};

export const authKeys = {
  all: ['auth'] as const,
  config: () => [...authKeys.all, 'config'] as const,
};

export const cookbookDependentKeys = [ingredientKeys.all, dishKeys.all, versionKeys.all, planKeys.all, labKeys.all, menuKeys.all] as const;
