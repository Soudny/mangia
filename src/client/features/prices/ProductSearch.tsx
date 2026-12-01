import { useState } from 'react';
import { chainName } from '../../../shared/chains';
import { productLabel, type Product } from '../../../shared/prices';
import { useT } from '../../i18n/i18n';
import { ApiError } from '../../lib/api';
import { formatCents, formatDate } from '../../lib/format';
import { useDebounced } from '../../lib/useDebounced';
import { Alert, Spinner } from '../../ui/Field';
import { usePreferredChains, usePriceStatus, useProductSearch } from './api';

/**
 * Debounced product search limited to the user's chains.
 * With `onPick`, each result gets a button (used to link an ingredient to a product).
 */
export function ProductSearch({
  initialQuery = '',
  onPick,
  pickLabel,
  compact = false,
}: {
  initialQuery?: string;
  onPick?: (product: Product) => void;
  pickLabel?: string;
  compact?: boolean;
}) {
  const t = useT();
  const [q, setQ] = useState(initialQuery);
  const debounced = useDebounced(q, 350);
  const status = usePriceStatus();
  const chains = usePreferredChains();
  const search = useProductSearch(debounced, status.data?.configured !== false);

  if (status.data && !status.data.configured) {
    return <Alert kind="info">{t(status.data.source === 'archive' ? 'prices.notImported' : 'prices.notSetUp')}</Alert>;
  }

  return (
    <div className="space-y-3">
      <input
        type="search"
        className="input"
        autoFocus
        placeholder={t('prices.searchPlaceholder')}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label={t('common.search')}
      />
      {chains.data && (
        <p className="text-xs text-ink-soft">
          {chains.data.usingAll ? t('prices.allChains') : t('prices.limitedTo', { count: chains.data.effective.length })}
        </p>
      )}
      {debounced.trim().length < 2 ? (
        !compact && <p className="text-sm text-ink-soft">{t('prices.typeMore')}</p>
      ) : search.isPending ? (
        <Spinner label={t('common.loading')} />
      ) : search.isError ? (
        <Alert>
          {search.error instanceof ApiError && search.error.status === 503 ? t('prices.notSetUp') : t('prices.unavailable')}
        </Alert>
      ) : search.data.length === 0 ? (
        <p className="text-sm text-ink-soft">{t('prices.noResults')}</p>
      ) : (
        <ul className="space-y-2">
          {search.data.map((p) => (
            <ProductResult key={p.ean} product={p} onPick={onPick} pickLabel={pickLabel} compact={compact} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ProductResult({
  product,
  onPick,
  pickLabel,
  compact,
}: {
  product: Product;
  onPick?: (p: Product) => void;
  pickLabel?: string;
  compact: boolean;
}) {
  const t = useT();
  const cheapest = product.chains[0];
  const shown = compact ? product.chains.slice(0, 1) : product.chains;
  return (
    <li className="card flex flex-wrap items-start justify-between gap-3 p-3">
      <div className="min-w-0 flex-1">
        <div className="font-medium">{productLabel(product)}</div>
        <div className="text-xs text-ink-soft">{t('prices.barcode', { ean: product.ean })}</div>
        <ul className="mt-2 space-y-1">
          {shown.map((c) => (
            <li key={c.chain} className="flex flex-wrap items-baseline gap-x-3 text-sm">
              <span className="w-24 shrink-0">{chainName(c.chain)}</span>
              {c === cheapest && product.chains.length > 1 ? (
                <span className="price-tag" title={t('prices.cheapest')}>
                  {formatCents(c.minCents)}
                </span>
              ) : (
                <span className="num font-semibold">{formatCents(c.minCents)}</span>
              )}
              {c.maxCents !== c.minCents && (
                <span className="num text-xs text-ink-soft">
                  {t('prices.range', { min: formatCents(c.minCents), max: formatCents(c.maxCents) })}
                </span>
              )}
              <span className="text-xs text-ink-soft">{t('prices.asOf', { date: formatDate(c.priceDate) })}</span>
            </li>
          ))}
        </ul>
      </div>
      {onPick && (
        <button type="button" className="btn-secondary shrink-0" onClick={() => onPick(product)}>
          {pickLabel}
        </button>
      )}
    </li>
  );
}
