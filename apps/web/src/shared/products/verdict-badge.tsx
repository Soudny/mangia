import type { ProductVerdict } from '@mangia/contracts/lab';
import { useT } from '../i18n/use-i18n';

type Props = { verdict: ProductVerdict };

const TONES: Record<ProductVerdict, string> = {
  good: 'bg-basil/15 text-basil',
  okay: 'bg-line text-muted',
  avoid: 'bg-danger/15 text-danger',
};

/** How a store product worked in a dish. */
export function VerdictBadge({ verdict }: Props) {
  const t = useT();
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONES[verdict]}`}>
      {t(`lab.verdict.${verdict}`)}
    </span>
  );
}
