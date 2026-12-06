import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { useDeleteReview } from '../api/use-delete-review';
import { ReviewItem } from '../components/review-item';
import { VersionSummary } from '../components/version-summary';
import type { VersionGroup } from '../model/version-groups';

type Props = { dishId: number; group: VersionGroup };

/** One version of the dish: its rating and ingredient ratings, then each time it was cooked. */
export function VersionReviews({ dishId, group }: Props) {
  const t = useT();
  const deleteReview = useDeleteReview(dishId);
  return (
    <section className="card space-y-4 p-5" aria-label={group.versionName}>
      <h2 className="text-lg font-semibold">{group.versionName}</h2>
      <VersionSummary group={group} />
      <ErrorAlert error={deleteReview.error} />
      <div>
        <h3 className="text-sm font-medium">{t('lab.reviews')}</h3>
        <ul className="divide-y divide-line">
          {group.reviews.map((review) => (
            <ReviewItem
              key={review.id}
              review={review}
              actions={
                <ConfirmButton
                  className="btn-ghost px-2 py-1 text-xs text-danger"
                  isDisabled={deleteReview.isPending}
                  onConfirm={() => {
                    deleteReview.mutate(review.id);
                  }}
                >
                  {t('lab.deleteReview')}
                </ConfirmButton>
              }
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
