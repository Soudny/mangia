import { useState } from 'react';
import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { PlanDishReview, ReviewIngredient } from '@mangia/contracts/lab';
import { useSaveDishReview } from '../api/use-save-dish-review';
import { DishReviewFields } from '../components/dish-review-fields';
import { ReviewIngredientRow } from '../components/review-ingredient-row';
import { draftOf, toReviewCommand, withProduct, withVerdict } from '../model/review-draft';
import { ReviewProductSearch } from './review-product-search';

type Props = { planId: number; review: PlanDishReview };

/** One dish of the plan to review, saved on its own. */
export function DishReviewCard({ planId, review }: Props) {
  const t = useT();
  const [draft, setDraft] = useState(() => draftOf(review));
  const [searchingFor, setSearchingFor] = useState<ReviewIngredient | null>(null);
  const save = useSaveDishReview(planId, review.dishId);
  return (
    <section className="card space-y-4 p-4">
      <header className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold">{review.dishName}</h3>
          {review.versionName ? <p className="text-sm text-muted">{t('plan.cookedAs', { version: review.versionName })}</p> : null}
        </div>
        <Link to={`/lab/${String(review.dishId)}`} className="shrink-0 text-sm text-muted hover:underline">
          {t('plan.openLab')}
        </Link>
      </header>
      <DishReviewFields
        draft={draft}
        onRating={(rating) => {
          setDraft({ ...draft, rating });
        }}
        onNotes={(notes) => {
          setDraft({ ...draft, notes });
        }}
      >
        {review.ingredients.length === 0 ? (
          <p className="text-sm text-muted">{t('plan.noIngredients')}</p>
        ) : (
          <ul>
            {review.ingredients.map((ingredient) => (
              <ReviewIngredientRow
                key={ingredient.ingredientId}
                ingredient={ingredient}
                used={draft.used.get(ingredient.ingredientId)}
                onProduct={(product) => {
                  setDraft(withProduct(draft, ingredient, product));
                }}
                onSearch={() => {
                  setSearchingFor(ingredient);
                }}
                onVerdict={(verdict) => {
                  setDraft(withVerdict(draft, ingredient.ingredientId, verdict));
                }}
              />
            ))}
          </ul>
        )}
      </DishReviewFields>
      <ErrorAlert error={save.error} />
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn-primary"
          disabled={save.isPending}
          onClick={() => {
            save.mutate(toReviewCommand(draft));
          }}
        >
          {t('plan.saveReview')}
        </button>
        {save.isSuccess ? <span className="text-sm text-basil">{t('plan.saved')}</span> : null}
      </div>
      {searchingFor ? (
        <ReviewProductSearch
          ingredientName={searchingFor.name}
          onPick={(product) => {
            setDraft(withProduct(draft, searchingFor, product));
            setSearchingFor(null);
          }}
          onClose={() => {
            setSearchingFor(null);
          }}
        />
      ) : null}
    </section>
  );
}
