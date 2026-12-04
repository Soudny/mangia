import { productLabel, type ChainPrice, type Product } from '@mangia/contracts/prices';
import { useT } from '../i18n/use-i18n';
import { ChainPriceRow } from './chain-price-row';
import { ProductPhoto } from './product-photo';

type Props = {
  product: Product;
  /** Its photo: undefined while looking, null when there is none. */
  imageUrl?: string | null;
  isCompact: boolean;
  pickLabel?: string;
  onPick?: (product: Product) => void;
};

export function ProductResult({ product, imageUrl, isCompact, pickLabel, onPick }: Props) {
  const t = useT();
  const [cheapest] = product.chains;
  const shown = isCompact ? product.chains.slice(0, 1) : product.chains;
  const hasComparison = product.chains.length > 1;
  const isCheapest = (price: ChainPrice) => hasComparison && price === cheapest;
  return (
    <li className="card flex flex-wrap items-start justify-between gap-3 p-3">
      <ProductPhoto url={imageUrl} />
      <div className="min-w-0 flex-1">
        <div className="font-semibold">{productLabel(product)}</div>
        <div className="text-xs text-muted">{t('prices.barcode', { ean: product.ean })}</div>
        <ul className="mt-2 space-y-1">
          {shown.map((price) => (
            <ChainPriceRow key={price.chain} price={price} isCheapest={isCheapest(price)} />
          ))}
        </ul>
      </div>
      {onPick ? (
        <button
          type="button"
          className="btn-secondary shrink-0"
          onClick={() => {
            onPick(product);
          }}
        >
          {pickLabel}
        </button>
      ) : null}
    </li>
  );
}
