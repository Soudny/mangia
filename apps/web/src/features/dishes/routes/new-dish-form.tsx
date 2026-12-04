import { useController } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishKind, NamedRef } from '@mangia/contracts/cookbook';
import { AddDraftIngredient } from '../components/add-draft-ingredient';
import { DraftIngredientList } from '../components/draft-ingredient-list';
import { MethodEditor } from '../components/method-editor';
import { NewDishFields } from '../components/new-dish-fields';
import { NewDishPhoto } from '../components/new-dish-photo';
import type { useNewDishForm } from '../hooks/use-new-dish-form';
import { RefPicker } from './ref-picker';

type Props = {
  kind: DishKind;
  form: ReturnType<typeof useNewDishForm>;
  /** Whether it was filled in from a read recipe. */
  isRead: boolean;
  onCancel: () => void;
};

/** The new dish's form: written by the cook, or filled in from a recipe for them to check. */
export function NewDishForm({ kind, form, isRead, onCancel }: Props) {
  const t = useT();
  const instructions = useController({ control: form.control, name: 'instructions' });
  const renderPicker = (onPick: (ref: NamedRef) => void) => <RefPicker value={null} onChange={onPick} shouldAutoFocus />;
  return (
    <NewDishFields
      register={form.register}
      hasDescription={kind === 'dish'}
      hasInvalidMakeAhead={form.hasInvalidMakeAhead}
      canSubmit={form.canSubmit}
      onSubmit={(event) => {
        void form.submit(event);
      }}
      onCancel={onCancel}
      photo={<NewDishPhoto image={form.photo.image} isBusy={form.photo.isBusy} onFile={form.photo.choose} onRemove={form.photo.remove} />}
      ingredientList={
        <DraftIngredientList
          rows={form.ingredients.rows}
          newCount={form.ingredients.newCount}
          undecided={form.ingredients.undecided}
          isRead={isRead}
          renderPicker={renderPicker}
          onChange={form.ingredients.change}
          onChangeInRecipe={form.ingredients.changeInRecipe}
          footer={<AddDraftIngredient renderPicker={renderPicker} onAdd={form.ingredients.add} />}
        />
      }
      method={
        <MethodEditor
          id="dish-instructions"
          label={t('versions.instructions')}
          value={instructions.field.value}
          onChange={instructions.field.onChange}
        />
      }
    >
      {isRead ? <p className="rounded-md bg-basil-soft px-3 py-2 text-sm">{t('recipeSource.filled')}</p> : null}
      <ErrorAlert error={form.error ?? form.photo.error} />
    </NewDishFields>
  );
}
