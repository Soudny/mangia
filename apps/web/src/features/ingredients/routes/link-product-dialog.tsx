import { useT } from '@/shared/i18n/use-i18n';
import { ProductSearch } from '@/shared/products/product-search';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Modal } from '@/shared/ui/modal';
import { ingredientNames, type IngredientListItem } from '@mangia/contracts/ingredients';
import { productLabel } from '@mangia/contracts/prices';
import { useLinkIngredientProduct } from '../api/use-link-ingredient-product';

type Props = { ingredient: IngredientListItem; onClose: () => void };

const MAX_LABEL_LENGTH = 200;

export function LinkProductDialog({ ingredient, onClose }: Props) {
  const t = useT();
  const linkProduct = useLinkIngredientProduct();
  // Stores are searched by its Croatian name first, the likelier label, then by its English one.
  const searchNames = ingredientNames(ingredient);
  return (
    <Modal title={t('ingredients.linkTitle', { name: ingredient.name })} onClose={onClose} isWide>
      {linkProduct.error ? (
        <div className="mb-3">
          <ErrorAlert error={linkProduct.error} />
        </div>
      ) : null}
      <ProductSearch
        isCompact
        initialQuery={searchNames[0] ?? ingredient.name}
        initialAlso={searchNames.slice(1)}
        pickLabel={t('ingredients.pick')}
        onPick={(product) => {
          linkProduct.mutate(
            { id: ingredient.id, product: { ean: product.ean, label: productLabel(product).slice(0, MAX_LABEL_LENGTH) } },
            { onSuccess: onClose },
          );
        }}
      />
    </Modal>
  );
}
