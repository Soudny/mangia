import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { formatDate } from '@/shared/format/format-date';
import { useT } from '@/shared/i18n/use-i18n';
import { VerdictBadge } from '@/shared/products/verdict-badge';
import { Stars } from '@/shared/ui/stars';
import type { DishReview } from '@mangia/contracts/lab';

type Props = { review: DishReview; actions?: ReactNode };

/** A time the dish was cooked: the version, how it went, and the products used. */
export function ReviewItem({ review, actions }: Props) {
  const t = useT();
  return (
    <li className="card space-y-2 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-semibold">{formatDate(review.cookedAt)}</span>
          <span className="text-sm text-muted">{review.versionName}</span>
          {review.plan ? (
            <Link to={`/plans/${String(review.plan.id)}?tab=review`} className="text-sm text-muted hover:underline">
              {t('lab.fromPlan', { plan: review.plan.name })}
            </Link>
          ) : null}
        </div>
        {actions}
      </div>
      {review.rating === null ? <p className="text-sm text-muted">{t('lab.noRating')}</p> : <Stars rating={review.rating} />}
      {review.notes ? <p className="whitespace-pre-line text-sm">{review.notes}</p> : null}
      {review.products.length > 0 ? (
        <ul className="space-y-1 text-sm">
          {review.products.map((product) => (
            <li key={product.ingredientId} className="flex flex-wrap items-center gap-2">
              <span className="text-muted">{product.ingredientName}:</span>
              <span>{product.label}</span>
              {product.verdict ? <VerdictBadge verdict={product.verdict} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
