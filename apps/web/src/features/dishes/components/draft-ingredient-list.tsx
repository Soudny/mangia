import type { MessageKey } from '@/shared/i18n/translate';
import { useT } from '@/shared/i18n/use-i18n';
import { choicesFor, type DraftIngredientChange, type DraftIngredientRow, type IngredientChoice } from '../model/draft-ingredients';
import { UnitSelect } from './unit-select';

type Props = {
  rows: DraftIngredientRow[];
  newCount: { ingredients: number; components: number };
  onChange: (index: number, change: DraftIngredientChange) => void;
};

const CHOICE_LABELS: Record<Exclude<IngredientChoice, 'match'>, MessageKey> = {
  newIngredient: 'draftIngredients.newIngredient',
  newComponent: 'draftIngredients.newComponent',
  skip: 'draftIngredients.skip',
};

export function DraftIngredientList({ rows, newCount, onChange }: Props) {
  const t = useT();
  const choiceLabel = (row: DraftIngredientRow, choice: IngredientChoice) => {
    if (choice !== 'match') return t(CHOICE_LABELS[choice]);
    const name = row.match?.name ?? '';
    return t(row.match?.type === 'component' ? 'draftIngredients.yourComponent' : 'draftIngredients.yourIngredient', { name });
  };
  return (
    <section aria-labelledby="draft-ingredients">
      <h3 id="draft-ingredients" className="mb-1 font-semibold">
        {t('versions.ingredients')}
      </h3>
      <p className="mb-2 text-sm text-muted">{t('draftIngredients.help')}</p>
      <ul className="divide-y divide-line rounded-md border border-line">
        {rows.map((row, index) => (
          <li key={`${row.name}-${String(index)}`} className="grid items-center gap-2 p-2 sm:grid-cols-[5rem_7rem_1fr_15rem]">
            <input
              className="input"
              inputMode="decimal"
              placeholder={t('versions.quantity')}
              aria-label={t('draftIngredients.quantityFor', { name: row.name })}
              value={row.quantity}
              onChange={(event) => {
                onChange(index, { quantity: event.target.value });
              }}
            />
            <UnitSelect
              className="input"
              value={row.unit}
              onChange={(unit) => {
                onChange(index, { unit });
              }}
            />
            <span className={row.choice === 'skip' ? 'text-muted line-through' : ''}>
              {row.name}
              {row.note ? <span className="text-sm text-muted"> · {row.note}</span> : null}
            </span>
            <select
              className="input"
              aria-label={t('draftIngredients.choiceFor', { name: row.name })}
              value={row.choice}
              onChange={(event) => {
                onChange(index, { choice: event.target.value as IngredientChoice });
              }}
            >
              {choicesFor(row).map((choice) => (
                <option key={choice} value={choice}>
                  {choiceLabel(row, choice)}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
      {newCount.ingredients + newCount.components > 0 ? (
        <p className="mt-2 text-sm text-muted">
          {t('draftIngredients.willCreate', { ingredients: newCount.ingredients, components: newCount.components })}
        </p>
      ) : null}
    </section>
  );
}
