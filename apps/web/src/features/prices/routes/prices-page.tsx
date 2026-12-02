import { useT } from '@/shared/i18n/use-i18n';
import { ProductSearch } from '@/shared/products/product-search';
import { PageHeader } from '@/shared/ui/page-header';

export function PricesPage() {
  const t = useT();
  return (
    <div className="max-w-2xl">
      <PageHeader title={t('prices.title')} />
      <ProductSearch />
    </div>
  );
}
