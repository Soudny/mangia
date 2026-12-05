import { useT } from '@/shared/i18n/use-i18n';
import { ProductResult } from '@/shared/products/product-result';
import type { LinkedOption } from '@mangia/contracts/plan';

type Props = { option: LinkedOption; position: number; imageUrl?: string | null };

/** A product linked to the item, preferred or an alternative, with its prices at the plan's stores if they sell it. */
export function LinkedOptionItem({ option, position, imageUrl }: Props) {
  const t = useT();
  const tag = position === 0 ? t('ingredients.preferred') : t('ingredients.alternative', { number: position });
  return (
    <li>
      <p className="mb-1 text-xs font-semibold text-muted">{tag}</p>
      {option.product ? (
        <ul>
          <ProductResult product={option.product} imageUrl={imageUrl} isCompact={false} />
        </ul>
      ) : (
        <p className="card p-3 text-muted">
          {option.label} · {t('shop.notAtTheseStores')}
        </p>
      )}
    </li>
  );
}
