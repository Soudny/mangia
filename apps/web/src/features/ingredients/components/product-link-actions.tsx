import { useT } from '@/shared/i18n/use-i18n';
import type { IngredientListItem } from '@mangia/contracts/ingredients';

type Props = { ingredient: IngredientListItem; onLink: () => void; onUnlink: () => void };

export function ProductLinkActions({ ingredient, onLink, onUnlink }: Props) {
  const t = useT();
  if (!ingredient.productEan) {
    return (
      <div className="flex min-w-52 flex-wrap items-center gap-2 text-sm">
        <button type="button" className="btn-secondary px-2.5 py-1" onClick={onLink}>
          {t('ingredients.linkProduct')}
        </button>
      </div>
    );
  }
  return (
    <div className="flex min-w-52 flex-wrap items-center gap-2 text-sm">
      <span className="max-w-56 truncate" title={`${ingredient.productLabel ?? ''} · ${ingredient.productEan}`}>
        {ingredient.productLabel}
      </span>
      <button type="button" className="text-basil hover:underline" onClick={onLink}>
        {t('ingredients.changeProduct')}
      </button>
      <button type="button" className="text-muted hover:underline" onClick={onUnlink}>
        {t('ingredients.unlink')}
      </button>
    </div>
  );
}
