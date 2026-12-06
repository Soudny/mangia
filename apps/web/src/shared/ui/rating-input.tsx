import { RATING_MAX, RATING_MIN, RATING_STEP } from '@mangia/contracts/lab';
import { useT } from '../i18n/use-i18n';
import { Stars } from './stars';

type Props = { value: number | null; onChange: (value: number | null) => void };

const DEFAULT_RATING = 3;

/** Rates from one to five stars in quarters; the cook may also leave it unrated. */
export function RatingInput({ value, onChange }: Props) {
  const t = useT();
  if (value === null)
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted">{t('lab.noRating')}</span>
        <button
          type="button"
          className="btn-secondary px-3 py-1 text-sm"
          onClick={() => {
            onChange(DEFAULT_RATING);
          }}
        >
          {t('lab.rate')}
        </button>
      </div>
    );
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Stars rating={value} size="lg" />
      <input
        type="range"
        min={RATING_MIN}
        max={RATING_MAX}
        step={RATING_STEP}
        value={value}
        aria-label={t('lab.rating')}
        className="w-40 accent-basil"
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
      />
      <span className="num w-10 text-sm font-semibold">{value.toFixed(2)}</span>
      <button
        type="button"
        className="text-sm text-muted hover:underline"
        onClick={() => {
          onChange(null);
        }}
      >
        {t('lab.clearRating')}
      </button>
    </div>
  );
}
