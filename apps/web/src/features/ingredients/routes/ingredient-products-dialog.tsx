import { useSetIngredientProducts } from '@/shared/api/use-set-ingredient-products';
import { useT } from '@/shared/i18n/use-i18n';
import { canLinkMore, preferring, toLinkedProduct, withLinked, withoutLinked } from '@/shared/products/linked-products';
import { ProductSearch } from '@/shared/products/product-search';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Modal } from '@/shared/ui/modal';
import { ingredientNames, MAX_LINKED_PRODUCTS, type IngredientListItem, type LinkedProduct } from '@mangia/contracts/ingredients';
import { LinkedProductRow } from '../components/linked-product-row';

type Props = { ingredient: IngredientListItem; onClose: () => void };

/**
 * The store products an ingredient is bought as, by barcode: the one the cook prefers, then alternatives for a store
 * that does not have it. Each shows which of the cook's stores have it; more are found by searching.
 */
export function IngredientProductsDialog({ ingredient, onClose }: Props) {
  const t = useT();
  const setProducts = useSetIngredientProducts();
  const { products } = ingredient;
  const save = (next: LinkedProduct[]) => {
    setProducts.mutate({ ingredientId: ingredient.id, products: next });
  };
  // Stores are searched by its Croatian name first, the likelier label, then by its English one.
  const searchNames = ingredientNames(ingredient);
  return (
    <Modal title={t('ingredients.productsTitle', { name: ingredient.name })} onClose={onClose} isWide>
      <div className="space-y-4">
        <ErrorAlert error={setProducts.error} />
        {products.length > 0 ? (
          <section>
            <p className="mb-2 text-sm text-muted">{t('ingredients.productsHelp')}</p>
            <ol className="divide-y divide-line rounded-md border border-line">
              {products.map((product, position) => (
                <LinkedProductRow
                  key={product.ean}
                  product={product}
                  position={position}
                  isBusy={setProducts.isPending}
                  onPrefer={() => {
                    save(preferring(products, product.ean));
                  }}
                  onRemove={() => {
                    save(withoutLinked(products, product.ean));
                  }}
                />
              ))}
            </ol>
          </section>
        ) : null}
        <section>
          <h3 className="mb-2 text-sm font-semibold">
            {t(products.length === 0 ? 'ingredients.findProduct' : 'ingredients.findAlternative')}
          </h3>
          {canLinkMore(products) ? (
            <ProductSearch
              isCompact
              initialQuery={searchNames[0] ?? ingredient.name}
              initialAlso={searchNames.slice(1)}
              pickLabel={t(products.length === 0 ? 'ingredients.pick' : 'ingredients.addAlternative')}
              pickedEans={new Set(products.map((product) => product.ean))}
              onPick={(product) => {
                save(withLinked(products, toLinkedProduct(product)));
              }}
            />
          ) : (
            <p className="text-sm text-muted">{t('ingredients.productsFull', { count: MAX_LINKED_PRODUCTS })}</p>
          )}
        </section>
        <div className="flex justify-end">
          <button type="button" className="btn-primary" onClick={onClose}>
            {t('common.done')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
