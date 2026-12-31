import { useI18n } from '@/shared/i18n/use-i18n';
import type { IngredientListItem } from '@mangia/contracts/ingredients';

type Props = { ingredient: IngredientListItem; onEdit: () => void };

/** The ingredient by its name in the UI's language, with its name in the other language below once it has both. */
export function IngredientSummary({ ingredient, onEdit }: Props) {
  const { lang, t } = useI18n();
  const own = lang === 'hr' ? ingredient.nameHr : ingredient.nameEn;
  const other = lang === 'hr' ? { lang: 'en', label: 'EN', name: ingredient.nameEn } : { lang: 'hr', label: 'HR', name: ingredient.nameHr };
  return (
    <div className="col-span-2 min-w-0 @4xl:col-span-1">
      <button type="button" className="text-left font-semibold hover:text-basil" onClick={onEdit}>
        {ingredient.name}
      </button>
      {own && other.name ? (
        <p className="text-xs text-muted" lang={other.lang}>
          {other.label} {other.name}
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
