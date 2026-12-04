import type { UseQueryResult } from '@tanstack/react-query';
import type { Product } from '@mangia/contracts/prices';
import { useT } from '../i18n/use-i18n';
import { ErrorAlert } from '../ui/error-alert';
import { Spinner } from '../ui/spinner';
import { ProductResult } from './product-result';
import type { ProductImageMap } from './use-product-images';
import { isSearchable } from './use-product-search';

type Props = {
  query: string;
  search: UseQueryResult<Product[]>;
  images: ProductImageMap;
  isCompact: boolean;
  pickLabel?: string;
  onPick?: (product: Product) => void;
};

export function ProductSearchResults({ query, search, images, isCompact, pickLabel, onPick }: Props) {
  const t = useT();
  if (!isSearchable(query)) return isCompact ? null : <p className="text-sm text-muted">{t('prices.typeMore')}</p>;
  if (search.isPending) return <Spinner label={t('common.loading')} />;
  if (search.isError) return <ErrorAlert error={search.error} />;
  if (search.data.length === 0) return <p className="text-sm text-muted">{t('prices.noResults')}</p>;
  return (
    <ul className="space-y-2">
      {search.data.map((product) => (
        <ProductResult
          key={product.ean}
          product={product}
          imageUrl={images[product.ean]}
          isCompact={isCompact}
          pickLabel={pickLabel}
          onPick={onPick}
        />
      ))}
    </ul>
  );
}
