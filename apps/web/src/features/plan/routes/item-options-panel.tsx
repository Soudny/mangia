import { useProductImages } from '@/shared/products/use-product-images';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { QueryState } from '@/shared/ui/query-state';
import type { ShoppingListItem } from '@mangia/contracts/plan';
import { productLabel } from '@mangia/contracts/prices';
import { useItemOptions } from '../api/use-item-options';
import { useLinkItemProduct } from '../api/use-link-item-product';
import { ItemOptions } from '../components/item-options';

type Props = { planId: number; item: ShoppingListItem };

/** What an item could be bought as at the plan's stores; picking another product links it to the ingredient. */
export function ItemOptionsPanel({ planId, item }: Props) {
  const options = useItemOptions(planId, item.ingredientId);
  const link = useLinkItemProduct();
  const shown = options.data ? [options.data.product, ...options.data.alternatives] : [];
  const images = useProductImages(shown.flatMap((product) => (product ? [product.ean] : [])));
  return (
    <>
      <QueryState query={options}>
        {(data) => (
          <ItemOptions
            options={data}
            images={images}
            usedBy={item.usedBy}
            isLinking={link.isPending}
            onUse={(product) => {
              link.mutate({ ingredientId: item.ingredientId, product: { ean: product.ean, label: productLabel(product) } });
            }}
          />
        )}
      </QueryState>
      <ErrorAlert error={link.error} />
    </>
  );
}
