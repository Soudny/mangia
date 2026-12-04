import type { ReactNode } from 'react';
import { useTimingText } from '@/shared/format/use-timing-text';
import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';
import { methodWaitMinutes } from '@mangia/contracts/dishes';
import { makesRecipe, type ChoiceOption, type DraftIngredientChange, type DraftIngredientRow as Row } from '../model/draft-ingredients';
import { instructionSteps } from '../model/instruction-steps';
import { DraftIngredientRow } from './draft-ingredient-row';

type Props = {
  row: Row;
  optionLabel: (option: ChoiceOption) => string;
  renderPicker: (onPick: (ref: NamedRef) => void) => ReactNode;
  onChange: (at: number, change: DraftIngredientChange) => void;
};

/**
 * The recipe read for a component the dish uses (its dough): what creating the dish creates it with, its
 * ingredients to decide on like the dish's own. Left out when the cook uses one of theirs.
 */
export function DraftComponentRecipe({ row, optionLabel, renderPicker, onChange }: Props) {
  const t = useT();
  const timing = useTimingText();
  if (!row.recipe) return null;
  if (row.choice === 'match') return <li className="px-3 pb-2 text-xs text-muted">{t('draftIngredients.recipeLeftOut')}</li>;
  if (!makesRecipe(row)) return null;
  const steps = instructionSteps(row.recipe.instructions);
  const ahead = timing.startAhead(methodWaitMinutes(row.recipe.instructions) + (row.recipe.makeAheadMinutes ?? 0));
  return (
    <li className="border-l-4 border-l-basil/40 bg-basil-soft/30 p-3 sm:ml-6">
      <p className="font-semibold">
        {t('draftIngredients.ownRecipe')}: {row.name}
        {ahead ? <span className="font-normal text-muted"> · {ahead}</span> : null}
      </p>
      <p className="text-xs text-muted">{t('draftIngredients.ownRecipeHelp', { name: row.name })}</p>
      {row.recipe.ingredients.length > 0 ? (
        <ul className="mt-2 divide-y divide-line rounded-md border border-line bg-surface">
          {row.recipe.ingredients.map((sub, at) => (
            <DraftIngredientRow
              key={`${sub.sourceName ?? sub.name}-${String(at)}`}
              row={sub}
              optionLabel={optionLabel}
              picker={renderPicker((ref) => {
                onChange(at, { choice: 'match', match: ref });
              })}
              onChange={(change) => {
                onChange(at, change);
              }}
            />
          ))}
        </ul>
      ) : null}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-basil">{t('draftIngredients.ownRecipeSteps', { count: steps?.length ?? 1 })}</summary>
        <p className="mt-1 whitespace-pre-line text-muted">{row.recipe.instructions}</p>
      </details>
    </li>
  );
}
