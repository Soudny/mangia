import { useT } from '@/shared/i18n/use-i18n';
import { QueryState } from '@/shared/ui/query-state';
import { usePlanReviews } from '../api/use-plan-reviews';
import { DishReviewCard } from './dish-review-card';

type Props = { planId: number };

/** The plan's lab: each dish reviewed on its own, once it is cooked. */
export function PlanReviewsPanel({ planId }: Props) {
  const t = useT();
  const reviews = usePlanReviews(planId);
  return (
    <div className="max-w-3xl space-y-4">
      <p className="text-sm text-muted">{t('plan.reviewHelp')}</p>
      <QueryState query={reviews}>
        {({ dishes }) => (
          <div className="space-y-6">
            {dishes.map((review) => (
              <DishReviewCard key={review.dishId} planId={planId} review={review} />
            ))}
          </div>
        )}
      </QueryState>
    </div>
  );
}
