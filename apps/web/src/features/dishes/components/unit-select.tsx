import { useT } from '@/shared/i18n/use-i18n';
import { isRecipeUnit, RECIPE_UNITS } from '@mangia/contracts/cookbook';

type Props = { value: string; onChange: (unit: string) => void; className?: string };

/** Picks a line's unit; an empty value is a plain count. A unit typed before the list existed stays selectable. */
export function UnitSelect({ value, onChange, className = 'input w-28' }: Props) {
  const t = useT();
  const isLegacy = value !== '' && !isRecipeUnit(value);
  return (
    <select
      className={className}
      aria-label={t('versions.unit')}
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
      }}
    >
      <option value="">{t('units.count')}</option>
      {RECIPE_UNITS.map((unit) => (
        <option key={unit} value={unit}>
          {t(`units.${unit}`)}
        </option>
      ))}
      {isLegacy ? <option value={value}>{value}</option> : null}
    </select>
  );
}
