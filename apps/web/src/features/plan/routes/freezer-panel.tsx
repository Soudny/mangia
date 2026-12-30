import { ErrorAlert } from '@/shared/ui/error-alert';
import type { CookingPlanDetails } from '@mangia/contracts/plan';
import { useSetComponentFrozen } from '../api/use-set-component-frozen';
import { FreezerCard } from '../components/freezer-card';

type Props = { plan: CookingPlanDetails };

/** Asks which of the plan's components are premade in the freezer; nothing when none can be frozen. */
export function FreezerPanel({ plan }: Props) {
  const setFrozen = useSetComponentFrozen(plan.id);
  if (plan.freezable.length === 0) return null;
  return (
    <div className="space-y-3">
      <ErrorAlert error={setFrozen.error} />
      <FreezerCard
        components={plan.freezable}
        isBusy={setFrozen.isPending}
        onToggle={({ id, isFrozen }) => {
          setFrozen.mutate({ componentId: id, isFrozen: !isFrozen });
        }}
      />
    </div>
  );
}
