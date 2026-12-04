import { useT } from '@/shared/i18n/use-i18n';
import { ProductResult } from '@/shared/products/product-result';
import type { ProductImageMap } from '@/shared/products/use-product-images';
import { Alert } from '@/shared/ui/alert';
import type { ItemOptions as Options } from '@mangia/contracts/plan';
import type { Product } from '@mangia/contracts/prices';

type Props = {
  options: Options;
  images: ProductImageMap;
  usedBy: readonly string[];
  isLinking: boolean;
  onUse: (product: Product) => void;
};

export function ItemOptions({ options, images, usedBy, isLinking, onUse }: Props) {
  const t = useT();
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted">{t('shop.neededFor', { dishes: usedBy.join(', ') })}</p>
      {options.note ? <Alert kind="info">{t(`shop.${options.note}`)}</Alert> : null}
      <div>
        <h3 className="mb-1 font-semibold">{t('shop.yourProduct')}</h3>
        {options.product ? (
          <ul>
            <ProductResult product={options.product} imageUrl={images[options.product.ean]} isCompact={false} />
          </ul>
        ) : (
          <p className="text-muted">{t('shop.noProduct')}</p>
        )}
      </div>
      {options.alternatives.length > 0 ? (
        <div>
          <h3 className="mb-1 font-semibold">{t('shop.otherProducts')}</h3>
          <ul className="space-y-2">
            {options.alternatives.map((product) => (
              <ProductResult
                key={product.ean}
                product={product}
                imageUrl={images[product.ean]}
                isCompact
                pickLabel={isLinking ? t('common.saving') : t('shop.useThis')}
                onPick={onUse}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
