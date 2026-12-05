import { useSetIngredientProducts } from '@/shared/api/use-set-ingredient-products';
import { canLinkMore, toLinkedProduct, withLinked } from '@/shared/products/linked-products';
import { useProductImages } from '@/shared/products/use-product-images';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { QueryState } from '@/shared/ui/query-state';
import type { ShoppingListItem } from '@mangia/contracts/plan';
import { useItemOptions } from '../api/use-item-options';
import { ItemOptions } from '../components/item-options';

type Props = { planId: number; item: ShoppingListItem };

/**
 * What an item could be bought as at the plan's stores; picking another product links it to the ingredient, as an
 * alternative when it already has one.
 */
export function ItemOptionsPanel({ planId, item }: Props) {
  const options = useItemOptions(planId, item.ingredientId);
  const setProducts = useSetIngredientProducts();
  const shown = options.data
    ? [...options.data.linked.map((option) => option.ean), ...options.data.alternatives.map((product) => product.ean)]
    : [];
  const images = useProductImages(shown);
  return (
    <>
      <QueryState query={options}>
        {(data) => (
          <ItemOptions
            options={data}
            images={images}
            usedBy={item.usedBy}
            isLinking={setProducts.isPending}
            canLinkMore={canLinkMore(item.products)}
            onAdd={(product) => {
              setProducts.mutate({ ingredientId: item.ingredientId, products: withLinked(item.products, toLinkedProduct(product)) });
            }}
          />
        )}
      </QueryState>
      <ErrorAlert error={setProducts.error} />
    </>
  );
}
