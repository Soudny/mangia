import { useCallback, useState } from 'react';
import { ProductPhoto } from '@/shared/products/product-photo';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { IngredientListItem } from '@mangia/contracts/ingredients';
import { useDeleteIngredient } from '../api/use-delete-ingredient';
import { useUpdateIngredient } from '../api/use-update-ingredient';
import { CategoryButton } from '../components/category-button';
import { IngredientControls } from '../components/ingredient-controls';
import { IngredientNameForm } from '../components/ingredient-name-form';
import { IngredientSummary } from '../components/ingredient-summary';
import { useRenameIngredientForm } from '../hooks/use-rename-ingredient-form';
import { INGREDIENT_GRID } from '../model/ingredient-grid';
import { CategoryDialog } from './category-dialog';

type Props = {
  ingredient: IngredientListItem;
  /** The photo of its preferred product: undefined while looking, null when there is none. */
  imageUrl?: string | null;
  onLink: () => void;
};

export function IngredientRow({ ingredient, imageUrl, onLink }: Props) {
  const rename = useRenameIngredientForm(ingredient);
  const updateIngredient = useUpdateIngredient();
  const deleteIngredient = useDeleteIngredient();
  const [isMoving, setIsMoving] = useState(false);
  const stopMoving = useCallback(() => {
    setIsMoving(false);
  }, []);
  const error = rename.error ?? updateIngredient.error ?? deleteIngredient.error;

  return (
    <li className="py-3">
      <div className={INGREDIENT_GRID}>
        <CategoryButton
          name={ingredient.name}
          category={ingredient.category}
          isBusy={updateIngredient.isPending}
          onClick={() => {
            setIsMoving(true);
          }}
        />
        {ingredient.products.length > 0 ? <ProductPhoto url={imageUrl} /> : <span />}
        {rename.isEditing ? (
          <div className="col-span-full @4xl:col-span-4 @4xl:col-start-3">
            <IngredientNameForm
              register={rename.register}
              isSaving={rename.isSaving}
              onSubmit={(event) => {
                void rename.submit(event);
              }}
              onCancel={rename.stopEditing}
            />
          </div>
        ) : (
          <>
            <IngredientSummary ingredient={ingredient} onEdit={rename.startEditing} />
            <IngredientControls
              ingredient={ingredient}
              onChange={(changes) => {
                updateIngredient.mutate({ id: ingredient.id, changes });
              }}
              onLink={onLink}
              onDelete={() => {
                deleteIngredient.mutate(ingredient.id);
              }}
            />
          </>
        )}
      </div>
      {isMoving ? (
        <CategoryDialog
          name={ingredient.name}
          category={ingredient.category}
          onPick={(category) => {
            stopMoving();
            if (category !== ingredient.category) updateIngredient.mutate({ id: ingredient.id, changes: { category } });
          }}
          onClose={stopMoving}
        />
      ) : null}
      {error ? (
        <div className="mt-2 px-4">
          <ErrorAlert error={error} />
        </div>
      ) : null}
    </li>
  );
}
