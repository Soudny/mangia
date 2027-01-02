import { useCallback, useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { useProductImages } from '@/shared/products/use-product-images';
import { EmptyState } from '@/shared/ui/empty-state';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { IngredientColumns } from '../components/ingredient-columns';
import { IngredientFilters } from '../components/ingredient-filters';
import { useIngredientFilter } from '../hooks/use-ingredient-filter';
import { AddIngredientPanel } from './add-ingredient-panel';
import { IngredientProductsDialog } from './ingredient-products-dialog';
import { IngredientRow } from './ingredient-row';

type Props = { ingredients: IngredientListItem[] };

export function IngredientList({ ingredients }: Props) {
  const t = useT();
  const { filter, setFilter, category, setCategory, categories, shown } = useIngredientFilter(ingredients);
  // Of every ingredient's preferred product, not only those shown, so filtering looks nothing up again.
  const images = useProductImages(ingredients.flatMap(({ products }) => products.slice(0, 1).map((product) => product.ean)));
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
          <IngredientFilters
            filter={filter}
            onFilter={setFilter}
            category={category}
            total={ingredients.length}
            categories={categories}
            onCategory={setCategory}
          />
          {shown.length === 0 ? <EmptyState>{t('ingredients.noneShown')}</EmptyState> : null}
          {shown.length > 0 ? (
            <div className="card @container">
              <IngredientColumns />
              <ul className="divide-y divide-line">
                {shown.map((ingredient) => (
                  <IngredientRow
                    key={ingredient.id}
                    ingredient={ingredient}
                    imageUrl={images[ingredient.products[0]?.ean ?? '']}
                    onLink={() => {
                      setLinkingId(ingredient.id);
                    }}
                  />
                ))}
              </ul>
            </div>
          ) : null}
        </>
      )}
      {linking ? <IngredientProductsDialog ingredient={linking} onClose={closeDialog} /> : null}
    </>
  );
}
