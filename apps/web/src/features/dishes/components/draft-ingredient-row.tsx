import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import {
  canBeStaple,
  choiceChange,
  choiceOptions,
  choiceValue,
  isPickingTheirs,
  needsDecision,
  type ChoiceOption,
  type DraftIngredientChange,
  type DraftIngredientRow as Row,
} from '../model/draft-ingredients';
import { UnitSelect } from './unit-select';

type Props = {
  row: Row;
  optionLabel: (option: ChoiceOption) => string;
  /** What the cook picks one of their own with, while they do. */
  picker: ReactNode;
  onChange: (change: DraftIngredientChange) => void;
};

function decisionKey(row: Row) {
  if (isPickingTheirs(row)) return 'draftIngredients.pickYours';
  return row.suggested.length > 0 ? 'draftIngredients.maybeYours' : 'draftIngredients.decide';
}

export function DraftIngredientRow({ row, optionLabel, picker, onChange }: Props) {
  const t = useT();
  const isUndecided = needsDecision(row);
  const options = choiceOptions(row);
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
        {row.sourceName ? <p className="text-xs text-muted">{t('draftIngredients.sourceName', { name: row.sourceName })}</p> : null}
        {isUndecided ? <p className="text-xs font-semibold">{t(decisionKey(row))}</p> : null}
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
      <div className="space-y-1">
        <select
          className={`input ${isUndecided ? 'border-tag' : ''}`}
          aria-label={t('draftIngredients.choiceFor', { name: row.name })}
          aria-invalid={isUndecided}
          required
          value={choiceValue(row)}
          onChange={(event) => {
            const option = options.find((entry) => entry.value === event.target.value);
            if (option) onChange(choiceChange(option));
          }}
        >
          {row.choice === null ? (
            <option value="" disabled>
              {t('draftIngredients.pick')}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {optionLabel(option)}
            </option>
          ))}
        </select>
        {isPickingTheirs(row) ? picker : null}
      </div>
    </li>
  );
}
