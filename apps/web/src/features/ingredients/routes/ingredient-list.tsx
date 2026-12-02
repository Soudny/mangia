import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { useIngredientFilter } from '../hooks/use-ingredient-filter';
import { AddIngredientPanel } from './add-ingredient-panel';
import { IngredientRow } from './ingredient-row';
import { LinkProductDialog } from './link-product-dialog';

type Props = { ingredients: IngredientListItem[] };

export function IngredientList({ ingredients }: Props) {
  const t = useT();
  const { filter, setFilter, shown } = useIngredientFilter(ingredients);
  const [linking, setLinking] = useState<IngredientListItem | null>(null);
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
                  setLinking(ingredient);
                }}
              />
            ))}
          </ul>
        </>
      )}
      {linking ? (
        <LinkProductDialog
          ingredient={linking}
          onClose={() => {
            setLinking(null);
          }}
        />
      ) : null}
    </>
  );
}
