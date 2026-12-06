import type { DishLabDetails, ProductVerdict } from '@mangia/contracts/lab';

export type JudgedInDish = DishLabDetails['verdicts'][number]['products'];

/** How products worked in the dish, by the ingredient they were used for. */
export const verdictsByIngredient = (lab: DishLabDetails | undefined): ReadonlyMap<number, JudgedInDish> =>
  new Map((lab?.verdicts ?? []).map((ingredient) => [ingredient.ingredientId, ingredient.products]));

const ORDER: readonly ProductVerdict[] = ['good', 'okay', 'avoid'];

/** The products judged, in sections by verdict: those that work well first, those to avoid last. */
export const verdictSections = (products: JudgedInDish): { verdict: ProductVerdict; labels: string[] }[] =>
  ORDER.flatMap((verdict) => {
    const labels = products.filter((product) => product.verdict === verdict).map((product) => product.label);
    return labels.length > 0 ? [{ verdict, labels }] : [];
  });

/** The tone of the mark: a warning when a product is to be avoided, else good news when one works well. */
export function markTone(sections: readonly { verdict: ProductVerdict }[]): ProductVerdict {
  const given = new Set(sections.map((section) => section.verdict));
  if (given.has('avoid')) return 'avoid';
  return given.has('good') ? 'good' : 'okay';
}
