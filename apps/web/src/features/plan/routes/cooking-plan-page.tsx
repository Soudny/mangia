import { useParams } from 'react-router';
import { QueryState } from '@/shared/ui/query-state';
import { useCookingPlan } from '../api/use-cooking-plan';
import { CookingPlanView } from './cooking-plan-view';

export function CookingPlanPage() {
  const plan = useCookingPlan(Number(useParams().id));
  return <QueryState query={plan}>{(details) => <CookingPlanView plan={details} />}</QueryState>;
}
