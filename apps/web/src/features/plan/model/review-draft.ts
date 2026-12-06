import type { JudgedProduct, PlanDishReview, ProductVerdict, ReviewIngredient, SaveDishReviewCommand } from '@mangia/contracts/lab';

type Product = { ean: string; label: string };

/** A dish's review as the cook fills it in: products used, by ingredient. */
export type ReviewDraft = {
  rating: number | null;
  notes: string;
  used: ReadonlyMap<number, JudgedProduct>;
};

export function draftOf(review: PlanDishReview): ReviewDraft {
  const used = new Map<number, JudgedProduct>();
  for (const ingredient of review.ingredients) if (ingredient.used) used.set(ingredient.ingredientId, ingredient.used);
  return { rating: review.rating, notes: review.notes ?? '', used };
}

/**
 * The draft with the product used for an ingredient (none when null). A product picked again keeps its verdict; a
 * new one starts at what the cook said of it before in this dish.
 */
export function withProduct(draft: ReviewDraft, ingredient: ReviewIngredient, product: Product | null): ReviewDraft {
  const used = new Map(draft.used);
  if (product === null) {
    used.delete(ingredient.ingredientId);
  } else {
    const current = draft.used.get(ingredient.ingredientId);
    const earlier = ingredient.earlier.find((judged) => judged.ean === product.ean);
    const verdict = current?.ean === product.ean ? current.verdict : (earlier?.verdict ?? null);
    used.set(ingredient.ingredientId, { ean: product.ean, label: product.label, verdict });
  }
  return { ...draft, used };
}

export function withVerdict(draft: ReviewDraft, ingredientId: number, verdict: ProductVerdict | null): ReviewDraft {
  const current = draft.used.get(ingredientId);
  if (!current) return draft;
  return { ...draft, used: new Map(draft.used).set(ingredientId, { ...current, verdict }) };
}

export const toReviewCommand = ({ rating, notes, used }: ReviewDraft): SaveDishReviewCommand => ({
  rating,
  notes: notes.trim() === '' ? null : notes.trim(),
  products: [...used].map(([ingredientId, product]) => ({ ingredientId, ...product })),
});

/** The products to pick from for an ingredient: those linked to it, then any used or judged before, each once. */
export function productChoices(ingredient: ReviewIngredient, used: Product | undefined): Product[] {
  const seen = new Set<string>();
  return [...ingredient.linked, ...ingredient.earlier, ...(used ? [used] : [])]
    .filter((product) => {
      if (seen.has(product.ean)) return false;
      seen.add(product.ean);
      return true;
    })
    .map(({ ean, label }) => ({ ean, label }));
}
