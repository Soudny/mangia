import { chainName } from '../../../shared/chains';
import { productLabel } from '../../../shared/prices';
import { useT } from '../../i18n/i18n';
import { ApiError } from '../../lib/api';
import { useDebounced } from '../../lib/useDebounced';
import { Alert, Spinner } from '../../ui/Field';
import { usePriceStatus, useProductSearch } from '../prices/api';

const LIMIT = 50;

/**
 * The branded store products an ingredient name covers, at the user's chains.
 * Prices are left out on purpose: this answers "what would count as this ingredient?".
 */
export function IngredientMatches({ name }: { name: string }) {
  const t = useT();
  const debounced = useDebounced(name.trim(), 300);
  const status = usePriceStatus();
  const search = useProductSearch(debounced, status.data?.configured !== false, LIMIT);

  if (status.data && !status.data.configured) {
    return <Alert kind="info">{t(status.data.source === 'archive' ? 'prices.notImported' : 'prices.notSetUp')}</Alert>;
  }
  if (debounced.length < 2) return <p className="text-sm text-muted">{t('ingredients.matchesTypeMore')}</p>;
  if (search.isPending) return <Spinner label={t('common.loading')} />;
  if (search.isError) {
    return (
      <Alert>{search.error instanceof ApiError && search.error.status === 503 ? t('prices.notSetUp') : t('prices.unavailable')}</Alert>
    );
  }
  if (search.data.length === 0) return <p className="text-sm text-muted">{t('ingredients.matchesNone', { name: debounced })}</p>;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="text-sm font-semibold">{t('ingredients.matchesTitle', { name: debounced })}</h3>
        <span className="text-sm text-muted">
          {t('ingredients.matchesCount', { count: search.data.length === LIMIT ? `${LIMIT}+` : search.data.length })}
        </span>
      </div>
      <ul className="max-h-80 divide-y divide-line overflow-y-auto rounded-md border border-line">
        {search.data.map((p) => (
          <li key={p.ean} className="px-3 py-2">
            <div className="text-sm">{productLabel(p)}</div>
            <div className="text-xs text-muted">
              {t('ingredients.soldAt', { chains: p.chains.map((c) => chainName(c.chain)).join(', ') })}
            </div>
          </li>
        ))}
      </ul>
      {search.data.length === LIMIT && <p className="mt-2 text-xs text-muted">{t('ingredients.matchesMore', { count: LIMIT })}</p>}
    </div>
  );
}
