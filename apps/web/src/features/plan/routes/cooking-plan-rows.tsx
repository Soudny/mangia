import type { CookingPlanListItem } from '@mangia/contracts/plan';
import { CookingPlanRow } from './cooking-plan-row';

type Props = { plans: CookingPlanListItem[] };

/** Cooking plans as rows, in the order given. */
export function CookingPlanRows({ plans }: Props) {
  return (
    <ul className="card divide-y divide-line">
      {plans.map((plan) => (
        <CookingPlanRow key={plan.id} plan={plan} />
      ))}
    </ul>
  );
}
