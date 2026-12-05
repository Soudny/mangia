import { formatDate } from '@/shared/format/format-date';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import type { DeletedDish } from '@mangia/contracts/dishes';

type Props = { deleted: DeletedDish[]; onReadAnyway: () => void };

/** Reminds the cook they deleted what this link gave before, and why; they can still read it. */
export function DeletedBeforeNotice({ deleted, onReadAnyway }: Props) {
  const t = useT();
  if (deleted.length === 0) return null;
  return (
    <Alert kind="info">
      <p className="font-semibold">{t('recipeSource.deletedBefore')}</p>
      <ul className="mt-2 space-y-2">
        {deleted.map((dish) => (
          <li key={`${dish.name}:${dish.deletedAt}`}>
            <p>{t('recipeSource.deletedDish', { name: dish.name, date: formatDate(dish.deletedAt) })}</p>
            <p className="text-muted">
              {dish.reason ? t('recipeSource.deletedReason', { reason: dish.reason }) : t('recipeSource.deletedNoReason')}
            </p>
          </li>
        ))}
      </ul>
      <button type="button" className="btn-secondary mt-3" onClick={onReadAnyway}>
        {t('recipeSource.readAnyway')}
      </button>
    </Alert>
  );
}
