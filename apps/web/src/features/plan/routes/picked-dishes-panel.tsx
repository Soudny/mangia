import { useNavigate } from 'react-router';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { useCreateShoppingPlan } from '../api/use-create-shopping-plan';
import { PickedDishes } from '../components/picked-dishes';
import type { useDishPicks } from '../hooks/use-dish-picks';

type Props = { selection: ReturnType<typeof useDishPicks>; nameOf: (dishId: number) => string };

/** The picked dishes and their portions; planning makes a shopping plan and opens it. */
export function PickedDishesPanel({ selection, nameOf }: Props) {
  const navigate = useNavigate();
  const createPlan = useCreateShoppingPlan();
  return (
    <>
      <PickedDishes
        picks={selection.picks}
        nameOf={nameOf}
        isCreating={createPlan.isPending}
        onPortionsChange={selection.setPortions}
        onRemove={selection.toggle}
        onClear={selection.clear}
        onPlan={() => {
          createPlan.mutate(
            { dishes: selection.picks },
            {
              onSuccess: ({ id }) => {
                void navigate(`/shopping/${String(id)}`);
              },
            },
          );
        }}
      />
      <ErrorAlert error={createPlan.error} />
    </>
  );
}
