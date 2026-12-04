import { Fragment, type ReactNode } from 'react';
import type { MessageKey } from '@/shared/i18n/translate';
import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';
import type { ChoiceOption, DraftIngredientChange, DraftIngredientRow as Row, IngredientChoice } from '../model/draft-ingredients';
import { DraftComponentRecipe } from './draft-component-recipe';
import { DraftIngredientRow } from './draft-ingredient-row';

type Props = {
  rows: Row[];
  newCount: { ingredients: number; components: number };
  undecided: number;
  /** A picker of the cook's own ingredients and components that calls `onPick` with the one they choose. */
  renderPicker: (onPick: (ref: NamedRef) => void) => ReactNode;
  onChange: (index: number, change: DraftIngredientChange) => void;
  /** Changes an ingredient of the recipe of the component at `index`. */
  onChangeInRecipe: (index: number, at: number, change: DraftIngredientChange) => void;
  /** Whether the rows were read from a recipe, which the help then explains. */
  isRead: boolean;
  /** Under the list: adding an ingredient. */
  footer?: ReactNode;
};

const CHOICE_LABELS: Record<Exclude<IngredientChoice, 'match'>, MessageKey> = {
  newIngredient: 'draftIngredients.newIngredient',
  newComponent: 'draftIngredients.newComponent',
  eitherWay: 'draftIngredients.eitherWay',
  skip: 'draftIngredients.skip',
};

export function DraftIngredientList({ rows, newCount, undecided, renderPicker, onChange, onChangeInRecipe, isRead, footer }: Props) {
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
      {isRead ? <p className="mb-2 text-sm text-muted">{t('draftIngredients.help')}</p> : null}
      {rows.length === 0 ? <p className="text-sm text-muted">{t('newDish.noIngredients')}</p> : null}
      {undecided > 0 ? <p className="mb-2 text-sm font-semibold">{t('draftIngredients.undecided', { count: undecided })}</p> : null}
      <ul className={rows.length === 0 ? 'hidden' : 'divide-y divide-line rounded-md border border-line'}>
        {rows.map((row, index) => (
          <Fragment key={`${row.sourceName ?? row.name}-${String(index)}`}>
            <DraftIngredientRow
              row={row}
              optionLabel={optionLabel}
              picker={renderPicker((ref) => {
                onChange(index, { choice: 'match', match: ref });
              })}
              onChange={(change) => {
                onChange(index, change);
              }}
            />
            <DraftComponentRecipe
              row={row}
              optionLabel={optionLabel}
              renderPicker={renderPicker}
              onChange={(at, change) => {
                onChangeInRecipe(index, at, change);
              }}
            />
          </Fragment>
        ))}
      </ul>
      {newCount.ingredients + newCount.components > 0 ? (
        <p className="mt-2 text-sm text-muted">
          {t('draftIngredients.willCreate', { ingredients: newCount.ingredients, components: newCount.components })}
        </p>
      ) : null}
      {footer}
    </section>
  );
}
