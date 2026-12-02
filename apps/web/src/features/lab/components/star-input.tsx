import { useT } from '@/shared/i18n/use-i18n';

type Props = { value: number | null; onChange: (value: number | null) => void };

const STAR_VALUES = [1, 2, 3, 4, 5] as const;

export function StarInput({ value, onChange }: Props) {
  const t = useT();
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label={t('lab.rating')}>
      {STAR_VALUES.map((stars) => (
        <button
          key={stars}
          type="button"
          role="radio"
          aria-checked={value === stars}
          aria-label={t('lab.stars', { count: stars })}
          className={`text-2xl leading-none ${value !== null && stars <= value ? 'text-tag' : 'text-line hover:text-tag/60'}`}
          onClick={() => {
            onChange(value === stars ? null : stars);
          }}
        >
          ★
        </button>
      ))}
      {value === null && <span className="ml-2 text-sm text-muted">{t('lab.noRating')}</span>}
    </div>
  );
}
