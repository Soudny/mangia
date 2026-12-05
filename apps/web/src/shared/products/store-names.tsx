import { chainName } from '@mangia/contracts/chains';
import type { Product } from '@mangia/contracts/prices';
import { formatCents } from '../format/format-money';
import { useT } from '../i18n/use-i18n';

type Props = { product: Product };

/** Which of the cook's stores have a product, and what it costs there, from cheapest to dearest. */
export function StoreNames({ product }: Props) {
  const t = useT();
  if (product.chains.length === 0) return <p className="text-xs text-muted">{t('prices.atNoneOfYourStores')}</p>;
  const cents = product.chains.map((price) => price.minCents);
  const low = Math.min(...cents);
  const high = Math.max(...cents);
  return (
    <p className="text-xs text-muted">
      {t('prices.atYourStores', { stores: product.chains.map((price) => chainName(price.chain)).join(', ') })}
      <span className="num ml-2">
        {low === high ? formatCents(low) : t('prices.range', { min: formatCents(low), max: formatCents(high) })}
      </span>
    </p>
  );
}
