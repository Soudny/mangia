import { useNavigate } from 'react-router';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { useCreateCookingPlan } from '../api/use-create-cooking-plan';
import { PickedDishes } from '../components/picked-dishes';
import type { useDishPicks } from '../hooks/use-dish-picks';

type Props = { selection: ReturnType<typeof useDishPicks>; nameOf: (dishId: number) => string };

/** The picked dishes and their portions; planning makes a cooking plan and opens it. */
export function PickedDishesPanel({ selection, nameOf }: Props) {
  const navigate = useNavigate();
  const createPlan = useCreateCookingPlan();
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
                void navigate(`/plans/${String(id)}`);
              },
            },
          );
        }}
      />
      <ErrorAlert error={createPlan.error} />
    </>
  );
}
