import { useT } from '@/shared/i18n/use-i18n';
import type { IngredientListItem } from '@mangia/contracts/ingredients';

type Props = { ingredient: IngredientListItem; onManage: () => void };

/** The product an ingredient is bought as, and how many alternatives it has; opens them to change. */
export function ProductLinkActions({ ingredient, onManage }: Props) {
  const t = useT();
  const [preferred, ...alternatives] = ingredient.products;
  if (!preferred) {
    return (
      <button type="button" className="btn-secondary px-2.5 py-1 text-sm" onClick={onManage}>
        {t('ingredients.linkProduct')}
      </button>
    );
  }
  return (
    <div className="text-sm">
      <p className="truncate" title={`${preferred.label} · ${preferred.ean}`}>
        {preferred.label}
      </p>
      <div className="flex items-center gap-2">
        <button type="button" className="text-basil hover:underline" onClick={onManage}>
          {t('ingredients.manageProducts')}
        </button>
        {alternatives.length > 0 ? (
          <span className="chip" title={alternatives.map((product) => product.label).join('\n')}>
            {t('ingredients.alternativesCount', { count: alternatives.length })}
          </span>
        ) : null}
      </div>
    </div>
  );
}
