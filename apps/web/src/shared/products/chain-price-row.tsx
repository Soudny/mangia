import { chainName } from '@mangia/contracts/chains';
import type { ChainPrice } from '@mangia/contracts/prices';
import { formatDate } from '../format/format-date';
import { formatCents } from '../format/format-money';
import { useT } from '../i18n/use-i18n';

type Props = { price: ChainPrice; isCheapest: boolean };

export function ChainPriceRow({ price, isCheapest }: Props) {
  const t = useT();
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 text-sm">
      <span className="w-24 shrink-0">{chainName(price.chain)}</span>
      {isCheapest ? (
        <span className="price-tag" title={t('prices.cheapest')}>
          {formatCents(price.minCents)}
        </span>
      ) : (
        <span className="num font-semibold">{formatCents(price.minCents)}</span>
      )}
      {price.maxCents === price.minCents ? null : (
        <span className="num text-xs text-muted">
          {t('prices.range', { min: formatCents(price.minCents), max: formatCents(price.maxCents) })}
        </span>
      )}
      <span className="text-xs text-muted">{t('prices.asOf', { date: formatDate(price.priceDate) })}</span>
    </li>
  );
}
