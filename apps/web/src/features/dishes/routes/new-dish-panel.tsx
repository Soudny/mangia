import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishKind } from '@mangia/contracts/cookbook';
import { DraftIngredientList } from '../components/draft-ingredient-list';
import { NewDishFields } from '../components/new-dish-fields';
import { NewDishPhoto } from '../components/new-dish-photo';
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
        hasInvalidMakeAhead={form.hasInvalidMakeAhead}
        canSubmit={form.canSubmit}
        onSubmit={(event) => {
          void form.submit(event);
        }}
        onCancel={form.close}
        photo={
          <NewDishPhoto
            image={form.photo.image}
            stepImages={form.photo.stepImages}
            isBusy={form.photo.isBusy}
            onFile={form.photo.choose}
            onRemove={form.photo.remove}
          />
        }
        ingredientList={
          form.ingredients.rows.length > 0 ? (
            <DraftIngredientList
              rows={form.ingredients.rows}
              newCount={form.ingredients.newCount}
              undecided={form.ingredients.undecided}
              renderPicker={(onPick) => <RefPicker value={null} onChange={onPick} shouldAutoFocus />}
              onChange={form.ingredients.change}
              onChangeInRecipe={form.ingredients.changeInRecipe}
            />
          ) : null
        }
      >
        <ErrorAlert error={form.error ?? form.photo.error} />
      </NewDishFields>
    </div>
  );
}
