import type { ReactNode } from 'react';
import type { MessageKey } from '@/shared/i18n/translate';
import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';
import type { ChoiceOption, DraftIngredientChange, DraftIngredientRow as Row, IngredientChoice } from '../model/draft-ingredients';
import { DraftIngredientRow } from './draft-ingredient-row';

type Props = {
  rows: Row[];
  newCount: { ingredients: number; components: number };
  undecided: number;
  /** A picker of the cook's own ingredients and components that calls `onPick` with the one they choose. */
  renderPicker: (onPick: (ref: NamedRef) => void) => ReactNode;
  onChange: (index: number, change: DraftIngredientChange) => void;
};

const CHOICE_LABELS: Record<Exclude<IngredientChoice, 'match'>, MessageKey> = {
  newIngredient: 'draftIngredients.newIngredient',
  newComponent: 'draftIngredients.newComponent',
  eitherWay: 'draftIngredients.eitherWay',
  skip: 'draftIngredients.skip',
};

export function DraftIngredientList({ rows, newCount, undecided, renderPicker, onChange }: Props) {
  const t = useT();
  const optionLabel = (option: ChoiceOption) => {
    switch (option.kind) {
      case 'use': {
        const name = option.ref.name;
        return t(option.ref.type === 'component' ? 'draftIngredients.yourComponent' : 'draftIngredients.yourIngredient', { name });
      }
      case 'other': {
        return t('draftIngredients.otherOfYours');
      }
      case 'choice': {
        return t(CHOICE_LABELS[option.value]);
      }
    }
  };
  return (
    <section aria-labelledby="draft-ingredients">
      <h3 id="draft-ingredients" className="mb-1 font-semibold">
        {t('versions.ingredients')}
      </h3>
      <p className="mb-2 text-sm text-muted">{t('draftIngredients.help')}</p>
      {undecided > 0 ? <p className="mb-2 text-sm font-semibold">{t('draftIngredients.undecided', { count: undecided })}</p> : null}
      <ul className="divide-y divide-line rounded-md border border-line">
        {rows.map((row, index) => (
          <DraftIngredientRow
            key={`${row.sourceName ?? row.name}-${String(index)}`}
            row={row}
            optionLabel={optionLabel}
            picker={renderPicker((ref) => {
              onChange(index, { choice: 'match', match: ref });
            })}
            onChange={(change) => {
              onChange(index, change);
            }}
          />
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
