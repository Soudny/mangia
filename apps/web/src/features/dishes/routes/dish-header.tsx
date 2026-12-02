import { useNavigate } from 'react-router';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishDetails } from '@mangia/contracts/dishes';
import { useDeleteDish } from '../api/use-delete-dish';
import { DishDetailsForm } from '../components/dish-details-form';
import { DishSummary } from '../components/dish-summary';
import { useDishDetailsForm } from '../hooks/use-dish-details-form';
import { dishesPath } from '../model/dishes-path';

type Props = { dish: DishDetails };

export function DishHeader({ dish }: Props) {
  const navigate = useNavigate();
  const details = useDishDetailsForm(dish);
  const deleteDish = useDeleteDish();
  const error = details.error ?? deleteDish.error;
  return (
    <div className="mt-3">
      {error ? (
        <div className="mb-3">
          <ErrorAlert error={error} />
        </div>
      ) : null}
      {details.isEditing ? (
        <DishDetailsForm
          register={details.register}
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
          onDelete={() => {
            deleteDish.mutate(dish.id, {
              onSuccess: () => {
                void navigate(dishesPath(dish.kind), { replace: true });
              },
            });
          }}
        />
      )}
    </div>
  );
}
