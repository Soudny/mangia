import { RATING_STEP, type DishReview, type ProductVerdict } from '@mangia/contracts/lab';

/** How a product used for one of the dish's ingredients worked in a version: the latest word on it. */
export type VersionProduct = { ingredientId: number; ingredientName: string; ean: string; label: string; verdict: ProductVerdict | null };

/** A version of the dish and everything its reviews say: the reviews, its average rating, and its products. */
export type VersionGroup = {
  versionId: number;
  versionName: string;
  reviews: DishReview[];
  /** The average of its rated reviews, to the quarter star; null when none is rated. */
  rating: number | null;
  ratedCount: number;
  products: VersionProduct[];
};

const toQuarter = (value: number) => Math.round(value / RATING_STEP) * RATING_STEP;

function latestProducts(reviews: readonly DishReview[]): VersionProduct[] {
  const seen = new Set<string>();
  const products: VersionProduct[] = [];
  for (const review of reviews)
    for (const product of review.products) {
      const key = `${String(product.ingredientId)}:${product.ean}`;
      if (seen.has(key)) continue;
      seen.add(key);
      products.push(product);
    }
  return products.sort((a, b) => a.ingredientName.localeCompare(b.ingredientName) || a.label.localeCompare(b.label));
}

/** The reviews, newest first, grouped by version; the version cooked most recently comes first. */
export function versionGroups(reviews: readonly DishReview[]): VersionGroup[] {
  const byVersion = new Map<number, DishReview[]>();
  for (const review of reviews) byVersion.set(review.versionId, [...(byVersion.get(review.versionId) ?? []), review]);
  return [...byVersion].map(([versionId, ofVersion]) => {
    const ratings = ofVersion.flatMap((review) => (review.rating === null ? [] : [review.rating]));
    return {
      versionId,
      versionName: ofVersion[0]?.versionName ?? '',
      reviews: ofVersion,
      rating: ratings.length > 0 ? toQuarter(ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) : null,
      ratedCount: ratings.length,
      products: latestProducts(ofVersion),
    };
  });
}
