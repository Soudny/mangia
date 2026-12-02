import { useT } from '@/shared/i18n/use-i18n';
import { chainName } from '@mangia/contracts/chains';
import { productLabel, type Product } from '@mangia/contracts/prices';

type Props = { term: string; products: Product[]; hasMore: boolean; limit: number };

export function ProductMatches({ term, products, hasMore, limit }: Props) {
  const t = useT();
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="text-sm font-semibold">{t('ingredients.matchesTitle', { name: term })}</h3>
        <span className="text-sm text-muted">
          {t('ingredients.matchesCount', { count: hasMore ? `${String(limit)}+` : products.length })}
        </span>
      </div>
      <ul className="max-h-80 divide-y divide-line overflow-y-auto rounded-md border border-line">
        {products.map((product) => (
          <li key={product.ean} className="px-3 py-2">
            <div className="text-sm">{productLabel(product)}</div>
            <div className="text-xs text-muted">
              {t('ingredients.soldAt', { chains: product.chains.map((price) => chainName(price.chain)).join(', ') })}
            </div>
          </li>
        ))}
      </ul>
      {hasMore ? <p className="mt-2 text-xs text-muted">{t('ingredients.matchesMore', { count: limit })}</p> : null}
    </div>
  );
}
