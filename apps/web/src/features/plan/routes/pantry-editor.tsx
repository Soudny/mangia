import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { EmptyState } from '@/shared/ui/empty-state';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishListItem } from '@mangia/contracts/dishes';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import type { PantryDetails } from '@mangia/contracts/plan';
import { PantryChoices } from '../components/pantry-choices';
import { PantryFooter } from '../components/pantry-footer';
import { StaplesList } from '../components/staples-list';
import { usePantryEditor } from '../hooks/use-pantry-editor';
import { pantryIngredients, staples } from '../model/pantry-ingredients';

type Props = { pantry: PantryDetails; ingredients: readonly IngredientListItem[]; components: readonly DishListItem[] };

export function PantryEditor({ pantry, ingredients, components }: Props) {
  const t = useT();
  const editor = usePantryEditor(pantry);
  const [filter, setFilter] = useState('');
  const shown = pantryIngredients(ingredients, filter);
  const stapleList = staples(ingredients);

  return (
    <>
      {editor.wasSaved ? (
        <div className="mb-4">
          <Alert kind="success">{t('pantry.saved')}</Alert>
        </div>
      ) : null}
      {editor.error ? (
        <div className="mb-4">
          <ErrorAlert error={editor.error} />
        </div>
      ) : null}
      {ingredients.length === 0 ? (
        <EmptyState>{t('pantry.empty')}</EmptyState>
      ) : (
        <div className="space-y-6">
          <input
            type="search"
            className="input max-w-xs"
            placeholder={t('pantry.filter')}
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
            }}
          />
          {shown.length > 0 ? (
            <PantryChoices
              title={t('pantry.ingredients')}
              items={shown}
              checkedIds={editor.ingredientIds}
              onToggle={editor.toggleIngredient}
            />
          ) : null}
          {components.length > 0 ? (
            <PantryChoices
              title={t('pantry.components')}
              help={t('pantry.componentsHelp')}
              items={components}
              checkedIds={editor.componentIds}
              onToggle={editor.toggleComponent}
            />
          ) : null}
          {stapleList.length > 0 ? <StaplesList staples={stapleList} /> : null}
        </div>
      )}
      <PantryFooter
        count={editor.ingredientIds.size + editor.componentIds.size}
        isDirty={editor.isDirty}
        isSaving={editor.isSaving}
        onSave={editor.save}
      />
    </>
  );
}
