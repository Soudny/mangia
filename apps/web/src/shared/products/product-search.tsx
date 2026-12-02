import { useState } from 'react';
import type { Product } from '@mangia/contracts/prices';
import { useDebounced } from '../hooks/use-debounced';
import { useT } from '../i18n/use-i18n';
import { Alert } from '../ui/alert';
import { ProductSearchResults } from './product-search-results';
import { SearchScope } from './search-scope';
import { usePriceStatus } from './use-price-status';
import { useProductSearch } from './use-product-search';

type Props = {
  initialQuery?: string;
  pickLabel?: string;
  isCompact?: boolean;
  onPick?: (product: Product) => void;
};

const DEBOUNCE_MS = 350;

export function ProductSearch({ initialQuery = '', pickLabel, isCompact = false, onPick }: Props) {
  const t = useT();
  const [query, setQuery] = useState(initialQuery);
  const debounced = useDebounced(query, DEBOUNCE_MS);
  const status = usePriceStatus();
  const search = useProductSearch(debounced, { isEnabled: status.data?.isConfigured !== false });

  if (status.data && !status.data.isConfigured) {
    return <Alert kind="info">{t(status.data.source === 'archive' ? 'prices.notImported' : 'prices.notSetUp')}</Alert>;
  }

  return (
    <div className="space-y-3">
      <input
        type="search"
        className="input"
        autoFocus
        placeholder={t('prices.searchPlaceholder')}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
        aria-label={t('common.search')}
      />
      <SearchScope />
      <ProductSearchResults query={debounced} search={search} isCompact={isCompact} pickLabel={pickLabel} onPick={onPick} />
    </div>
  );
}
