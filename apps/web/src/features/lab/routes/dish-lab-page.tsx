import { useParams } from 'react-router';
import { useDishLab } from '@/shared/api/use-dish-lab';
import { QueryState } from '@/shared/ui/query-state';
import { DishLab } from './dish-lab';

export function DishLabPage() {
  const dishId = Number(useParams().dishId);
  const lab = useDishLab(dishId);
  return <QueryState query={lab}>{(details) => <DishLab lab={details} />}</QueryState>;
}
