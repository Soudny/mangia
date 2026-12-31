import type { TFunction } from '@/shared/i18n/translate';
import { isRecipeUnit } from '@mangia/contracts/cookbook';
import type { ShoppingAmount, ShoppingListItem } from '@mangia/contracts/plan';

/** What there is to buy, staples that ran out included, and apart from it the staples that are at home. */
export function splitItems(items: readonly ShoppingListItem[]) {
  const isStapleAtHome = (item: ShoppingListItem) => item.isStaple && item.hasAtHome;
  return { toBuy: items.filter((item) => !isStapleAtHome(item)), staples: items.filter(isStapleAtHome) };
}

export const toBuyCount = (items: readonly ShoppingListItem[]): number => items.filter((item) => !item.hasAtHome).length;

const quantity = new Intl.NumberFormat('hr-HR', { maximumFractionDigits: 2 });

const amountText = (t: TFunction, amount: ShoppingAmount): string => {
  const unit = amount.unit === null ? '' : ` ${isRecipeUnit(amount.unit) ? t(`units.${amount.unit}`) : amount.unit}`;
  return `${quantity.format(amount.quantity)}${unit}`;
};

/** "400 g + 2", with "some" when a recipe does not say how much. */
export function amountsText(t: TFunction, item: Pick<ShoppingListItem, 'amounts' | 'hasUnmeasured'>): string {
  const parts = item.amounts.map((amount) => amountText(t, amount));
  if (item.hasUnmeasured) parts.push(t('shop.some'));
  return parts.join(' + ');
}

export const planDishesText = (dishes: readonly { name: string; portions: number }[], t: TFunction): string =>
  dishes.map((dish) => t('shop.dishPortions', { name: dish.name, count: dish.portions })).join(' · ');
