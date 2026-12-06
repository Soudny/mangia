import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { RatingInput } from '@/shared/ui/rating-input';
import type { ReviewDraft } from '../model/review-draft';

type Props = {
  draft: ReviewDraft;
  onRating: (rating: number | null) => void;
  onNotes: (notes: string) => void;
  /** The dish's ingredients, as rows. */
  children: ReactNode;
};

/** How happy the cook was with a dish, their notes, and the products they used. */
export function DishReviewFields({ draft, onRating, onNotes, children }: Props) {
  const t = useT();
  return (
    <div className="space-y-4">
      <RatingInput value={draft.rating} onChange={onRating} />
      <label className="block space-y-1">
        <span className="text-sm font-medium">{t('lab.notes')}</span>
        <textarea
          className="input min-h-20"
          value={draft.notes}
          onChange={(event) => {
            onNotes(event.target.value);
          }}
        />
      </label>
      <div>
        <h4 className="text-sm font-medium">{t('plan.productsUsed')}</h4>
        {children}
      </div>
    </div>
  );
}
