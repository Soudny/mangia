import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { Photo } from '@/shared/ui/photo';
import { StartAheadChip } from '@/shared/ui/start-ahead-chip';
import type { DishListItem } from '@mangia/contracts/dishes';
import { dishPath } from '../model/dishes-path';

type Props = { dish: DishListItem };

export function DishCard({ dish }: Props) {
  const t = useT();
  return (
    <Link to={dishPath(dish.id)} className="card block h-full overflow-hidden transition-colors hover:border-basil">
      {dish.imageId ? <Photo image={{ id: dish.imageId }} alt="" className="aspect-[16/9] w-full" /> : null}
      <div className="p-4">
        <div className="font-semibold">{dish.name}</div>
        {dish.description ? <p className="mt-1 line-clamp-2 text-sm text-muted">{dish.description}</p> : null}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {dish.course ? <span className="chip border-basil/50 bg-basil-soft">{t(`courses.${dish.course}`)}</span> : null}
          <StartAheadChip minutes={dish.leadMinutes} />
          <span className="chip">{dish.mainVersionName ? t('dishes.main', { name: dish.mainVersionName }) : t('dishes.noMain')}</span>
          <span className="chip">
            {dish.versionCount === 1 ? t('dishes.oneVersion') : t('dishes.versions', { count: dish.versionCount })}
          </span>
        </div>
      </div>
    </Link>
  );
}
