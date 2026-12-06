import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { EmptyState } from '@/shared/ui/empty-state';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishReview } from '@mangia/contracts/lab';
import { useDeleteReview } from '../api/use-delete-review';
import { ReviewItem } from '../components/review-item';

type Props = { dishId: number; reviews: DishReview[] };

export function ReviewList({ dishId, reviews }: Props) {
  const t = useT();
  const deleteReview = useDeleteReview(dishId);
  if (reviews.length === 0) return <EmptyState>{t('lab.noReviews')}</EmptyState>;
  return (
    <>
      <ErrorAlert error={deleteReview.error} />
      <ul className="space-y-3">
        {reviews.map((review) => (
          <ReviewItem
            key={review.id}
            review={review}
            actions={
              <ConfirmButton
                className="btn-ghost px-2 py-1 text-sm text-danger"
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
    </>
  );
}
