import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { groupByCategory } from '@mangia/contracts/ingredients';
import type { ShoppingListItem } from '@mangia/contracts/plan';
import { useSetItemAtHome } from '../api/use-set-item-at-home';
import { ShoppingGroup } from '../components/shopping-group';
import { ShoppingItemRow } from '../components/shopping-item-row';
import { ShoppingListSection } from '../components/shopping-list-section';
import { splitItems } from '../model/shopping-list';
import { ItemOptionsPanel } from './item-options-panel';

type Props = { planId: number; items: readonly ShoppingListItem[] };

/** What the plan's dishes need: what to buy first, by where it is in the store, then staples at home. Ticking an item says it is at home. */
export function ShoppingList({ planId, items }: Props) {
  const t = useT();
  const setAtHome = useSetItemAtHome(planId);
  const [openId, setOpenId] = useState<number | null>(null);
  const { toBuy, staples } = splitItems(items);
  const row = (item: ShoppingListItem) => (
    <ShoppingItemRow
      key={item.ingredientId}
      item={item}
      isOpen={openId === item.ingredientId}
      onToggleAtHome={() => {
        setAtHome.mutate({ ingredientId: item.ingredientId, hasAtHome: !item.hasAtHome });
      }}
      onOpen={() => {
        setOpenId((current) => (current === item.ingredientId ? null : item.ingredientId));
      }}
    >
      <ItemOptionsPanel planId={planId} item={item} />
    </ShoppingItemRow>
  );
  return (
    <div className="space-y-6">
      <ErrorAlert error={setAtHome.error} />
      {toBuy.length > 0 ? (
        <ShoppingListSection title={t('shop.toBuy')} help={t('shop.toBuyHelp')}>
          {groupByCategory(toBuy).map((group) => (
            <ShoppingGroup key={group.category ?? 'unsorted'} title={t(`categories.${group.category ?? 'unsorted'}`)}>
              {group.items.map(row)}
            </ShoppingGroup>
          ))}
        </ShoppingListSection>
      ) : null}
      {staples.length > 0 ? (
        <ShoppingListSection title={t('shop.staples')} help={t('shop.staplesHelp')}>
          <ShoppingGroup>{staples.map(row)}</ShoppingGroup>
        </ShoppingListSection>
      ) : null}
    </div>
  );
}
