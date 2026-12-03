import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import type { DishDetails } from '@mangia/contracts/dishes';
import { UsedByLinks } from './used-by-links';

type Props = { dish: DishDetails; onEdit: () => void; onDelete: () => void };

export function DishSummary({ dish, onEdit, onDelete }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">{dish.name}</h1>
          <span className="chip">{t(dish.kind === 'dish' ? 'dishes.kindDish' : 'dishes.kindComponent')}</span>
          {dish.course ? <span className="chip">{t(`courses.${dish.course}`)}</span> : null}
        </div>
        {dish.description ? <p className="mt-1 max-w-prose text-muted">{dish.description}</p> : null}
        {dish.storeBought ? <p className="mt-1 text-sm text-muted">{t('dishes.canBeBought', { name: dish.storeBought.name })}</p> : null}
        <UsedByLinks dishes={dish.usedBy} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to={`/lab/${String(dish.id)}`} className="btn-secondary">
          {t('versions.lab')}
        </Link>
        <button type="button" className="btn-secondary" onClick={onEdit}>
          {t('common.edit')}
        </button>
        <ConfirmButton onConfirm={onDelete}>{t(dish.kind === 'dish' ? 'dishes.deleteDish' : 'dishes.deleteComponent')}</ConfirmButton>
      </div>
    </div>
  );
}
