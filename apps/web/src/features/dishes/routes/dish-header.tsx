import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router';
import { useIngredients } from '@/shared/api/use-ingredients';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishDetails } from '@mangia/contracts/dishes';
import { useDeleteDish } from '../api/use-delete-dish';
import { DeleteDishDialog } from '../components/delete-dish-dialog';
import { DishDetailsForm } from '../components/dish-details-form';
import { DishPhoto } from '../components/dish-photo';
import { DishSummary } from '../components/dish-summary';
import { useDishDetailsForm } from '../hooks/use-dish-details-form';
import { useDishPhoto } from '../hooks/use-dish-photo';
import { useStoreBoughtPairs } from '../hooks/use-store-bought-pairs';
import { dishesPath } from '../model/dishes-path';
import { storeBoughtChoices } from '../model/store-bought-pairs';
import { DishShareDialog } from './dish-share-dialog';

type Props = { dish: DishDetails };

export function DishHeader({ dish }: Props) {
  const navigate = useNavigate();
  const details = useDishDetailsForm(dish);
  const deleteDish = useDeleteDish();
  const [isAskingToDelete, setIsAskingToDelete] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const photo = useDishPhoto(dish.id);
  const ingredients = useIngredients();
  const pairs = useStoreBoughtPairs();
  const choices = dish.kind === 'component' ? storeBoughtChoices(ingredients.data ?? [], pairs, dish.id) : null;
  const error = details.error ?? photo.error;
  const closeDeleteDialog = useCallback(() => {
    setIsAskingToDelete(false);
  }, []);
  const closeShareDialog = useCallback(() => {
    setIsSharing(false);
  }, []);
  return (
    <div className="mt-3">
      {error ? (
        <div className="mb-3">
          <ErrorAlert error={error} />
        </div>
      ) : null}
      <DishPhoto imageId={dish.imageId} name={dish.name} isBusy={photo.isBusy} onFile={photo.choose} onRemove={photo.remove} />
      {details.isEditing ? (
        <DishDetailsForm
          register={details.register}
          storeBoughtChoices={choices}
          canSave={details.canSave}
          onSubmit={(event) => {
            void details.submit(event);
          }}
          onCancel={details.stopEditing}
        />
      ) : (
        <DishSummary
          dish={dish}
          onEdit={details.startEditing}
          onShare={() => {
            setIsSharing(true);
          }}
          onDelete={() => {
            deleteDish.reset();
            setIsAskingToDelete(true);
          }}
        />
      )}
      {isSharing ? <DishShareDialog dish={dish} onClose={closeShareDialog} /> : null}
      {isAskingToDelete ? (
        <DeleteDishDialog
          dish={dish}
          isDeleting={deleteDish.isPending}
          error={deleteDish.error}
          onDelete={(reason) => {
            deleteDish.mutate(
              { id: dish.id, reason },
              {
                onSuccess: () => {
                  void navigate(dishesPath(dish.kind), { replace: true });
                },
              },
            );
          }}
          onClose={closeDeleteDialog}
        />
      ) : null}
    </div>
  );
}
