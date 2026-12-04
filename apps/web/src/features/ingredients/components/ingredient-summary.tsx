import { useT } from '@/shared/i18n/use-i18n';
import type { IngredientListItem } from '@mangia/contracts/ingredients';

type Props = { ingredient: IngredientListItem; onEdit: () => void };

export function IngredientSummary({ ingredient, onEdit }: Props) {
  const t = useT();
  const { nameHr, nameEn } = ingredient;
  return (
    <div className="min-w-40 flex-1">
      <button type="button" className="text-left font-semibold hover:text-basil" onClick={onEdit}>
        {ingredient.name}
      </button>
      {nameHr && nameEn ? (
        <p className="text-xs text-muted">
          <span lang="hr">HR {nameHr}</span> · <span lang="en">EN {nameEn}</span>
        </p>
      ) : (
        <p className="text-xs text-muted">{t('ingredients.notTranslated')}</p>
      )}
      {ingredient.usageCount > 0 ? (
        <div className="mt-0.5 flex flex-wrap gap-1.5">
          <span className="chip">{t('ingredients.usedIn', { count: ingredient.usageCount })}</span>
        </div>
      ) : null}
    </div>
  );
}
