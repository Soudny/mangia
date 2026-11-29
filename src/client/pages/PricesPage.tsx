import { ProductSearch } from '../features/prices/ProductSearch';
import { useT } from '../i18n/i18n';
import { PageHeader } from '../ui/Field';

export function PricesPage() {
  const t = useT();
  return (
    <div className="max-w-2xl">
      <PageHeader title={t('prices.title')} />
      <ProductSearch />
    </div>
  );
}
