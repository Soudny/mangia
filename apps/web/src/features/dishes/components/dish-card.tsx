import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishListItem } from '@mangia/contracts/dishes';
import { dishPath } from '../model/dishes-path';

type Props = { dish: DishListItem };

export function DishCard({ dish }: Props) {
  const t = useT();
  return (
    <Link to={dishPath(dish.id)} className="card block h-full p-4 transition-colors hover:border-basil">
      <div className="font-semibold">{dish.name}</div>
      {dish.description ? <p className="mt-1 line-clamp-2 text-sm text-muted">{dish.description}</p> : null}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {dish.course ? <span className="chip border-basil/50 bg-basil-soft">{t(`courses.${dish.course}`)}</span> : null}
        <span className="chip">{dish.mainVersionName ? t('dishes.main', { name: dish.mainVersionName }) : t('dishes.noMain')}</span>
        <span className="chip">
          {dish.versionCount === 1 ? t('dishes.oneVersion') : t('dishes.versions', { count: dish.versionCount })}
        </span>
      </div>
    </Link>
  );
}
