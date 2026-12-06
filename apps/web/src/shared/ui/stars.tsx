import { RATING_MAX } from '@mangia/contracts/lab';
import { useT } from '../i18n/use-i18n';

type Props = { rating: number | null; size?: 'sm' | 'lg' };

/** How much of a star is lit, in quarters, as a width class. */
const FILL_WIDTHS = ['w-0', 'w-1/4', 'w-1/2', 'w-3/4', 'w-full'] as const;
const QUARTERS = 4;

export const starFill = (rating: number, index: number): (typeof FILL_WIDTHS)[number] =>
  FILL_WIDTHS[Math.round(Math.max(0, Math.min(1, rating - index)) * QUARTERS)] ?? 'w-0';

/** A rating out of five stars, lit in quarters. */
export function Stars({ rating, size = 'sm' }: Props) {
  const t = useT();
  if (rating === null) return null;
  const label = t('lab.stars', { count: rating });
  return (
    <span className={`inline-flex leading-none ${size === 'lg' ? 'text-2xl' : 'text-base'}`} role="img" aria-label={label} title={label}>
      {Array.from({ length: RATING_MAX }, (_, index) => (
        <span key={index} className="relative inline-block text-line">
          ★<span className={`absolute inset-y-0 left-0 overflow-hidden text-tag ${starFill(rating, index)}`}>★</span>
        </span>
      ))}
    </span>
  );
}
