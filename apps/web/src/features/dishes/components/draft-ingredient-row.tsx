import { useT } from '@/shared/i18n/use-i18n';
import {
  canBeStaple,
  choicesFor,
  needsDecision,
  type DraftIngredientChange,
  type DraftIngredientRow as Row,
  type IngredientChoice,
} from '../model/draft-ingredients';
import { UnitSelect } from './unit-select';

type Props = {
  row: Row;
  choiceLabel: (row: Row, choice: IngredientChoice) => string;
  onChange: (change: DraftIngredientChange) => void;
};

export function DraftIngredientRow({ row, choiceLabel, onChange }: Props) {
  const t = useT();
  const isUndecided = needsDecision(row);
  return (
    <li
      className={`grid items-center gap-2 p-2 sm:grid-cols-[5rem_7rem_1fr_15rem] ${isUndecided ? 'border-l-4 border-l-tag bg-tag/10' : ''}`}
    >
      <input
        className="input"
        inputMode="decimal"
        placeholder={t('versions.quantity')}
        aria-label={t('draftIngredients.quantityFor', { name: row.name })}
        value={row.quantity}
        onChange={(event) => {
          onChange({ quantity: event.target.value });
        }}
      />
      <UnitSelect
        className="input"
        value={row.unit}
        onChange={(unit) => {
          onChange({ unit });
        }}
      />
      <div className="min-w-0">
        <span className={row.choice === 'skip' ? 'text-muted line-through' : ''}>
          {row.name}
          {row.note ? <span className="text-sm text-muted"> · {row.note}</span> : null}
        </span>
        {isUndecided ? <p className="text-xs font-semibold">{t('draftIngredients.decide')}</p> : null}
        {canBeStaple(row) ? (
          <label className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <input
              type="checkbox"
              checked={row.isStaple}
              onChange={(event) => {
                onChange({ isStaple: event.target.checked });
              }}
            />
            {t('draftIngredients.staple')}
          </label>
        ) : null}
      </div>
      <select
        className={`input ${isUndecided ? 'border-tag' : ''}`}
        aria-label={t('draftIngredients.choiceFor', { name: row.name })}
        aria-invalid={isUndecided}
        required
        value={row.choice ?? ''}
        onChange={(event) => {
          onChange({ choice: event.target.value as IngredientChoice });
        }}
      >
        {isUndecided ? (
          <option value="" disabled>
            {t('draftIngredients.pick')}
          </option>
        ) : null}
        {choicesFor(row).map((choice) => (
          <option key={choice} value={choice}>
            {choiceLabel(row, choice)}
          </option>
        ))}
      </select>
    </li>
  );
}
