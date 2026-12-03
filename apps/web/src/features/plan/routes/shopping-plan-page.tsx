import { useParams } from 'react-router';
import { QueryState } from '@/shared/ui/query-state';
import { useShoppingPlan } from '../api/use-shopping-plan';
import { ShoppingPlanView } from './shopping-plan-view';

export function ShoppingPlanPage() {
  const plan = useShoppingPlan(Number(useParams().id));
  return <QueryState query={plan}>{(details) => <ShoppingPlanView plan={details} />}</QueryState>;
}
