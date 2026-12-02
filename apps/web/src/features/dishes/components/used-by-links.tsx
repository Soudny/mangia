import { Fragment } from 'react';
import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishName } from '@mangia/contracts/cookbook';
import { dishPath } from '../model/dishes-path';

type Props = { dishes: DishName[] };

export function UsedByLinks({ dishes }: Props) {
  const t = useT();
  if (dishes.length === 0) return null;
  return (
    <p className="mt-2 text-sm text-muted">
      {t('dishes.usedBy')}:{' '}
      {dishes.map((dish, index) => (
        <Fragment key={dish.id}>
          {index > 0 ? ', ' : null}
          <Link to={dishPath(dish.id)} className="text-basil hover:underline">
            {dish.name}
          </Link>
        </Fragment>
      ))}
    </p>
  );
}
