import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Spinner } from '@/shared/ui/spinner';
import { ProductMatches } from '../components/product-matches';
import { MATCH_LIMIT, useProductMatches } from '../hooks/use-product-matches';

type Props = { name: string };

export function IngredientMatches({ name }: Props) {
  const t = useT();
  const { term, status, search, isSearchable, hasMore } = useProductMatches(name);

  if (status.data && !status.data.isConfigured) {
    return <Alert kind="info">{t(status.data.source === 'archive' ? 'prices.notImported' : 'prices.notSetUp')}</Alert>;
  }
  if (!isSearchable) return <p className="text-sm text-muted">{t('ingredients.matchesTypeMore')}</p>;
  if (search.isPending) return <Spinner label={t('common.loading')} />;
  if (search.isError) return <ErrorAlert error={search.error} />;
  if (search.data.length === 0) return <p className="text-sm text-muted">{t('ingredients.matchesNone', { name: term })}</p>;
  return <ProductMatches term={term} products={search.data} hasMore={hasMore} limit={MATCH_LIMIT} />;
}
