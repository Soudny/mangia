import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { AddIngredientFields } from '../components/add-ingredient-fields';
import { useAddIngredientForm } from '../hooks/use-add-ingredient-form';
import { IngredientMatches } from './ingredient-matches';

type Props = { existing: readonly IngredientListItem[] };

export function AddIngredientPanel({ existing }: Props) {
  const t = useT();
  const { register, name, duplicate, submit, canSubmit, error } = useAddIngredientForm(existing);
  const help = duplicate ? t('ingredients.alreadyHave', { name: duplicate.name }) : t('ingredients.nameHelp');
  return (
    <AddIngredientFields
      register={register}
      canSubmit={canSubmit}
      help={help}
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      {error ? (
        <div className="mt-3">
          <ErrorAlert error={error} />
        </div>
      ) : null}
      <div className="mt-4 border-t border-line pt-4">
        <IngredientMatches name={name} />
      </div>
    </AddIngredientFields>
  );
}
