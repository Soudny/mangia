import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { useDeleteIngredient } from '../api/use-delete-ingredient';
import { useUnlinkIngredientProduct } from '../api/use-unlink-ingredient-product';
import { useUpdateIngredient } from '../api/use-update-ingredient';
import { IngredientNameForm } from '../components/ingredient-name-form';
import { IngredientSummary } from '../components/ingredient-summary';
import { ProductLinkActions } from '../components/product-link-actions';
import { StapleToggle } from '../components/staple-toggle';
import { useRenameIngredientForm } from '../hooks/use-rename-ingredient-form';

type Props = { ingredient: IngredientListItem; onLink: () => void };

export function IngredientRow({ ingredient, onLink }: Props) {
  const t = useT();
  const rename = useRenameIngredientForm(ingredient);
  const updateIngredient = useUpdateIngredient();
  const deleteIngredient = useDeleteIngredient();
  const unlinkProduct = useUnlinkIngredientProduct();
  const error = rename.error ?? updateIngredient.error ?? deleteIngredient.error ?? unlinkProduct.error;

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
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
        <StapleToggle
          isStaple={ingredient.isStaple}
          onChange={(isStaple) => {
            updateIngredient.mutate({ id: ingredient.id, changes: { isStaple } });
          }}
        />
        <ProductLinkActions
          ingredient={ingredient}
          onLink={onLink}
          onUnlink={() => {
            unlinkProduct.mutate(ingredient.id);
          }}
        />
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
