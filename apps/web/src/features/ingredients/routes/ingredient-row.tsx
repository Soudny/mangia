import { useT } from '@/shared/i18n/use-i18n';
import { ProductPhoto } from '@/shared/products/product-photo';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { useDeleteIngredient } from '../api/use-delete-ingredient';
import { useUpdateIngredient } from '../api/use-update-ingredient';
import { CategorySelect } from '../components/category-select';
import { IngredientNameForm } from '../components/ingredient-name-form';
import { IngredientSummary } from '../components/ingredient-summary';
import { ProductLinkActions } from '../components/product-link-actions';
import { StapleToggle } from '../components/staple-toggle';
import { useRenameIngredientForm } from '../hooks/use-rename-ingredient-form';

type Props = {
  ingredient: IngredientListItem;
  /** The photo of its preferred product: undefined while looking, null when there is none. */
  imageUrl?: string | null;
  onLink: () => void;
};

export function IngredientRow({ ingredient, imageUrl, onLink }: Props) {
  const t = useT();
  const rename = useRenameIngredientForm(ingredient);
  const updateIngredient = useUpdateIngredient();
  const deleteIngredient = useDeleteIngredient();
  const error = rename.error ?? updateIngredient.error ?? deleteIngredient.error;

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {ingredient.products.length > 0 ? <ProductPhoto url={imageUrl} /> : <div className="hidden w-14 shrink-0 sm:block" />}
        {rename.isEditing ? (
          <IngredientNameForm
            register={rename.register}
            isSaving={rename.isSaving}
            onSubmit={(event) => {
              void rename.submit(event);
            }}
            onCancel={rename.stopEditing}
          />
        ) : (
          <IngredientSummary ingredient={ingredient} onEdit={rename.startEditing} />
        )}
        <CategorySelect
          name={ingredient.name}
          category={ingredient.category}
          isBusy={updateIngredient.isPending}
          onChange={(category) => {
            updateIngredient.mutate({ id: ingredient.id, changes: { category } });
          }}
        />
        <StapleToggle
          isStaple={ingredient.isStaple}
          onChange={(isStaple) => {
            updateIngredient.mutate({ id: ingredient.id, changes: { isStaple } });
          }}
        />
        <ProductLinkActions ingredient={ingredient} onManage={onLink} />
        <ConfirmButton
          className="btn-ghost px-2 py-1 text-danger"
          onConfirm={() => {
            deleteIngredient.mutate(ingredient.id);
          }}
        >
          {t('common.delete')}
        </ConfirmButton>
      </div>
      {error ? (
        <div className="mt-2">
          <ErrorAlert error={error} />
        </div>
      ) : null}
    </li>
  );
}
