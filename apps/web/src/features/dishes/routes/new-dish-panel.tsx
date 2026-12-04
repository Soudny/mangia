import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishKind } from '@mangia/contracts/cookbook';
import { DraftIngredientList } from '../components/draft-ingredient-list';
import { NewDishFields } from '../components/new-dish-fields';
import { RecipeSourceFields } from '../components/recipe-source-fields';
import { useNewDishForm } from '../hooks/use-new-dish-form';
import { useRecipeSource } from '../hooks/use-recipe-source';
import { RefPicker } from './ref-picker';

type Props = { kind: DishKind };

export function NewDishPanel({ kind }: Props) {
  const t = useT();
  const form = useNewDishForm(kind);
  const source = useRecipeSource(form.fillFromDraft);
  if (!form.isOpen) {
    return (
      <button type="button" className="btn-primary mb-6" onClick={form.open}>
        {t(kind === 'dish' ? 'dishes.newDish' : 'dishes.newComponent')}
      </button>
    );
  }
  return (
    <div className="card mb-6 space-y-4 p-4">
      <RecipeSourceFields
        mode={source.mode}
        onModeChange={source.changeMode}
        url={source.url}
        onUrlChange={source.changeUrl}
        text={source.text}
        onTextChange={source.changeText}
        canRead={source.canRead}
        isReading={source.isReading}
        isFilled={source.isFilled}
        onRead={source.read}
      >
        <ErrorAlert error={source.error} />
      </RecipeSourceFields>
      <NewDishFields
        register={form.register}
        hasDescription={kind === 'dish'}
        canSubmit={form.canSubmit}
        onSubmit={(event) => {
          void form.submit(event);
        }}
        onCancel={form.close}
        ingredientList={
          form.ingredients.length > 0 ? (
            <DraftIngredientList
              rows={form.ingredients}
              newCount={form.newIngredientCount}
              undecided={form.undecided}
              renderPicker={(onPick) => <RefPicker value={null} onChange={onPick} shouldAutoFocus />}
              onChange={form.changeIngredient}
            />
          ) : null
        }
      >
        <ErrorAlert error={form.error} />
      </NewDishFields>
    </div>
  );
}
