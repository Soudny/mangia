import { useParams } from 'react-router';
import { useDish } from '@/shared/api/use-dish';
import { QueryState } from '@/shared/ui/query-state';
import { DishWorkspace } from './dish-workspace';

export function DishPage() {
  const { id } = useParams();
  const dish = useDish(Number(id));
  return <QueryState query={dish}>{(details) => <DishWorkspace dish={details} />}</QueryState>;
}
