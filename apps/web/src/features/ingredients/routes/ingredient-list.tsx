import { useCallback, useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { useIngredientFilter } from '../hooks/use-ingredient-filter';
import { AddIngredientPanel } from './add-ingredient-panel';
import { IngredientProductsDialog } from './ingredient-products-dialog';
import { IngredientRow } from './ingredient-row';

type Props = { ingredients: IngredientListItem[] };

export function IngredientList({ ingredients }: Props) {
  const t = useT();
  const { filter, setFilter, shown } = useIngredientFilter(ingredients);
  // By id, so the dialog shows the ingredient's products as they are after each change.
  const [linkingId, setLinkingId] = useState<number | null>(null);
  const linking = ingredients.find((ingredient) => ingredient.id === linkingId) ?? null;
  const closeDialog = useCallback(() => {
    setLinkingId(null);
  }, []);
  return (
    <>
      <AddIngredientPanel existing={ingredients} />
      {ingredients.length === 0 ? (
        <EmptyState>{t('ingredients.empty')}</EmptyState>
      ) : (
        <>
          <input
            type="search"
            className="input mb-3 max-w-xs"
            placeholder={t('ingredients.filter')}
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
            }}
          />
          <ul className="card divide-y divide-line">
            {shown.map((ingredient) => (
              <IngredientRow
                key={ingredient.id}
                ingredient={ingredient}
                onLink={() => {
                  setLinkingId(ingredient.id);
                }}
              />
            ))}
          </ul>
        </>
      )}
      {linking ? <IngredientProductsDialog ingredient={linking} onClose={closeDialog} /> : null}
    </>
  );
}
