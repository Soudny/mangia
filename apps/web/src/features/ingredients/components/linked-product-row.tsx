import { useT } from '@/shared/i18n/use-i18n';
import { StoreNames } from '@/shared/products/store-names';
import { useProduct } from '@/shared/products/use-product';
import type { LinkedProduct } from '@mangia/contracts/ingredients';

type Props = { product: LinkedProduct; position: number; isBusy: boolean; onPrefer: () => void; onRemove: () => void };

/** A product linked to an ingredient: preferred or an alternative, with which of the cook's stores have it. */
export function LinkedProductRow({ product, position, isBusy, onPrefer, onRemove }: Props) {
  const t = useT();
  const found = useProduct(product.ean);
  const isPreferred = position === 0;
  return (
    <li className="flex flex-wrap items-start justify-between gap-3 px-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className={isPreferred ? 'chip border-basil text-basil' : 'chip'}>
            {isPreferred ? t('ingredients.preferred') : t('ingredients.alternative', { number: position })}
          </span>
          <span className="text-sm font-medium">{product.label}</span>
        </div>
        <p className="text-xs text-muted">{t('prices.barcode', { ean: product.ean })}</p>
        {found.data === null ? <p className="text-xs text-muted">{t('prices.atNoneOfYourStores')}</p> : null}
        {found.data ? <StoreNames product={found.data} /> : null}
      </div>
      <div className="flex shrink-0 gap-2 text-sm">
        {isPreferred ? null : (
          <button type="button" className="text-basil hover:underline disabled:opacity-50" disabled={isBusy} onClick={onPrefer}>
            {t('ingredients.makePreferred')}
          </button>
        )}
        <button type="button" className="text-muted hover:underline disabled:opacity-50" disabled={isBusy} onClick={onRemove}>
          {t('ingredients.unlink')}
        </button>
      </div>
    </li>
  );
}
