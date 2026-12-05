import { useT } from '@/shared/i18n/use-i18n';
import type { IngredientListItem } from '@mangia/contracts/ingredients';

type Props = { ingredient: IngredientListItem; onManage: () => void };

/** The product an ingredient is bought as, and how many alternatives it has; opens them to change. */
export function ProductLinkActions({ ingredient, onManage }: Props) {
  const t = useT();
  const [preferred, ...alternatives] = ingredient.products;
  if (!preferred) {
    return (
      <div className="flex min-w-52 flex-wrap items-center gap-2 text-sm">
        <button type="button" className="btn-secondary px-2.5 py-1" onClick={onManage}>
          {t('ingredients.linkProduct')}
        </button>
      </div>
    );
  }
  return (
    <div className="flex min-w-52 flex-wrap items-center gap-2 text-sm">
      <span className="max-w-56 truncate" title={`${preferred.label} · ${preferred.ean}`}>
        {preferred.label}
      </span>
      {alternatives.length > 0 ? (
        <span className="chip" title={alternatives.map((product) => product.label).join('\n')}>
          {t('ingredients.alternativesCount', { count: alternatives.length })}
        </span>
      ) : null}
      <button type="button" className="text-basil hover:underline" onClick={onManage}>
        {t('ingredients.manageProducts')}
      </button>
    </div>
  );
}
