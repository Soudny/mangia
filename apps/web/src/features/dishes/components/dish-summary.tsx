import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishDetails } from '@mangia/contracts/dishes';
import { shortLink } from '../model/source-link';
import { UsedByLinks } from './used-by-links';

type Props = { dish: DishDetails; onEdit: () => void; onShare: () => void; onDelete: () => void };

export function DishSummary({ dish, onEdit, onShare, onDelete }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h1 className="text-2xl font-bold tracking-tight break-words">{dish.name}</h1>
          <span className="chip">{t(dish.kind === 'dish' ? 'dishes.kindDish' : 'dishes.kindComponent')}</span>
          {dish.course ? <span className="chip">{t(`courses.${dish.course}`)}</span> : null}
        </div>
        {dish.description ? <p className="mt-1 max-w-prose text-muted">{dish.description}</p> : null}
        {dish.storeBought ? <p className="mt-1 text-sm text-muted">{t('dishes.canBeBought', { name: dish.storeBought.name })}</p> : null}
        {dish.canFreeze ? <p className="mt-1 text-sm text-muted">{t('dishes.canFreeze')}</p> : null}
        {dish.sourceUrl ? (
          <p className="mt-1 text-sm text-muted">
            {t('dishes.startingPoint')}:{' '}
            <a href={dish.sourceUrl} target="_blank" rel="noreferrer" className="break-all underline hover:text-ink">
              {shortLink(dish.sourceUrl)}
            </a>
          </p>
        ) : null}
        <UsedByLinks dishes={dish.usedBy} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to={`/lab/${String(dish.id)}`} className="btn-secondary">
          {t('versions.lab')}
        </Link>
        <button type="button" className="btn-secondary" onClick={onEdit}>
          {t('common.edit')}
        </button>
        <button type="button" className="btn-secondary" onClick={onShare}>
          {t('share.button')}
          {dish.sharing.isPublic ? <span className="chip border-basil/50 bg-basil-soft text-ink">{t('share.isPublic')}</span> : null}
        </button>
        <button type="button" className="btn-danger" onClick={onDelete}>
          {t(dish.kind === 'dish' ? 'dishes.deleteDish' : 'dishes.deleteComponent')}
        </button>
      </div>
    </div>
  );
}
