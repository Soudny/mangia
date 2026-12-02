import { useT } from '@/shared/i18n/use-i18n';

type Props = { rating: number | null };

const MAX_STARS = 5;

export function Stars({ rating }: Props) {
  const t = useT();
  if (rating === null) return null;
  return (
    <span className="text-tag" title={t('lab.stars', { count: rating })} aria-label={t('lab.stars', { count: rating })}>
      {'★'.repeat(rating)}
      <span className="text-line">{'★'.repeat(MAX_STARS - rating)}</span>
    </span>
  );
}
