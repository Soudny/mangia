import { useT } from '../../i18n/i18n';

export function Stars({ rating }: { rating: number | null }) {
  const t = useT();
  if (rating === null) return null;
  return (
    <span className="text-tag" title={t('lab.stars', { count: rating })} aria-label={t('lab.stars', { count: rating })}>
      {'★'.repeat(rating)}
      <span className="text-line">{'★'.repeat(5 - rating)}</span>
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  const t = useT();
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label={t('lab.rating')}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={t('lab.stars', { count: n })}
          className={`text-2xl leading-none ${value !== null && n <= value ? 'text-tag' : 'text-line hover:text-tag/60'}`}
          onClick={() => onChange(value === n ? null : n)}
        >
          ★
        </button>
      ))}
      {value === null && <span className="ml-2 text-sm text-ink-soft">{t('lab.noRating')}</span>}
    </div>
  );
}
