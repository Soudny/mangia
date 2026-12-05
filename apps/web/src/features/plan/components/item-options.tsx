import { useT } from '@/shared/i18n/use-i18n';
import { ProductResult } from '@/shared/products/product-result';
import type { ProductImageMap } from '@/shared/products/use-product-images';
import { Alert } from '@/shared/ui/alert';
import type { ItemOptions as Options } from '@mangia/contracts/plan';
import type { Product } from '@mangia/contracts/prices';
import { LinkedOptionItem } from './linked-option-item';

type Props = {
  options: Options;
  images: ProductImageMap;
  usedBy: readonly string[];
  isLinking: boolean;
  canLinkMore: boolean;
  onAdd: (product: Product) => void;
};

/** The item's linked products, preferred first, and other products at the plan's stores to add as alternatives. */
export function ItemOptions({ options, images, usedBy, isLinking, canLinkMore, onAdd }: Props) {
  const t = useT();
  const hasLinked = options.linked.length > 0;
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted">{t('shop.neededFor', { dishes: usedBy.join(', ') })}</p>
      {options.note ? <Alert kind="info">{t(`shop.${options.note}`)}</Alert> : null}
      <div>
        <h3 className="mb-1 font-semibold">{t('shop.yourProduct')}</h3>
        {hasLinked ? (
          <ol className="space-y-2">
            {options.linked.map((option, position) => (
              <LinkedOptionItem key={option.ean} option={option} position={position} imageUrl={images[option.ean]} />
            ))}
          </ol>
        ) : (
          <p className="text-muted">{t('shop.noProduct')}</p>
        )}
      </div>
      {options.alternatives.length > 0 && canLinkMore ? (
        <div>
          <h3 className="mb-1 font-semibold">{t('shop.otherProducts')}</h3>
          <ul className="space-y-2">
            {options.alternatives.map((product) => (
              <ProductResult
                key={product.ean}
                product={product}
                imageUrl={images[product.ean]}
                isCompact
                isPickDisabled={isLinking}
                pickLabel={t(hasLinked ? 'shop.addAlternative' : 'shop.useThis')}
                onPick={onAdd}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
