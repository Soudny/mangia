import { useT } from '@/shared/i18n/use-i18n';
import { VerdictBadge } from '@/shared/products/verdict-badge';
import type { IngredientVerdicts } from '@mangia/contracts/lab';

type Props = { verdicts: readonly IngredientVerdicts[] };

/** How the store products used in the dish worked, by ingredient: the latest word on each. */
export function ProductVerdicts({ verdicts }: Props) {
  const t = useT();
  if (verdicts.length === 0) return <p className="text-sm text-muted">{t('lab.noProducts')}</p>;
  return (
    <ul className="space-y-3">
      {verdicts.map((ingredient) => (
        <li key={ingredient.ingredientId}>
          <h3 className="text-sm font-medium">{ingredient.ingredientName}</h3>
          <ul className="mt-1 space-y-1">
            {ingredient.products.map((product) => (
              <li key={product.ean} className="flex items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate" title={product.label}>
                  {product.label}
                </span>
                {product.verdict ? <VerdictBadge verdict={product.verdict} /> : null}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
