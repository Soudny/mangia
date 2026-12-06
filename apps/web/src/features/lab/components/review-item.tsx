import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { formatDate } from '@/shared/format/format-date';
import { useT } from '@/shared/i18n/use-i18n';
import { Stars } from '@/shared/ui/stars';
import type { DishReview } from '@mangia/contracts/lab';

type Props = { review: DishReview; actions?: ReactNode };

/** One time the version was cooked: when, in which plan, its rating and notes. */
export function ReviewItem({ review, actions }: Props) {
  const t = useT();
  return (
    <li className="flex items-start gap-3 py-2.5">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium">{formatDate(review.cookedAt)}</span>
          {review.rating === null ? <span className="text-sm text-muted">{t('lab.noRating')}</span> : <Stars rating={review.rating} />}
        </div>
        {review.plan ? (
          <Link
            to={`/plans/${String(review.plan.id)}?tab=review`}
            className="block truncate text-xs text-muted hover:underline"
            title={review.plan.name}
          >
            {t('lab.fromPlan', { plan: review.plan.name })}
          </Link>
        ) : null}
        {review.notes ? <p className="whitespace-pre-line text-sm">{review.notes}</p> : null}
      </div>
      <div className="shrink-0">{actions}</div>
    </li>
  );
}
