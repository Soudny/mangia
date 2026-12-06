import { useT } from '@/shared/i18n/use-i18n';
import { toLinkedProduct } from '@/shared/products/linked-products';
import { ProductSearch } from '@/shared/products/product-search';
import { Modal } from '@/shared/ui/modal';
import type { LinkedProduct } from '@mangia/contracts/ingredients';

type Props = { ingredientName: string; onPick: (product: LinkedProduct) => void; onClose: () => void };

/** Finds the store product used for an ingredient when it is not one linked to it. */
export function ReviewProductSearch({ ingredientName, onPick, onClose }: Props) {
  const t = useT();
  return (
    <Modal title={t('plan.findProduct', { name: ingredientName })} isWide onClose={onClose}>
      <ProductSearch
        isCompact
        initialQuery={ingredientName}
        pickLabel={t('ingredients.pick')}
        onPick={(product) => {
          onPick(toLinkedProduct(product));
        }}
      />
    </Modal>
  );
}
