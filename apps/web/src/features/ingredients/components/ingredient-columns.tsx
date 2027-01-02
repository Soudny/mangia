import { useT } from '@/shared/i18n/use-i18n';
import { INGREDIENT_GRID } from '../model/ingredient-grid';

/** The headings of the ingredient list where it is wide enough for columns; each control also says what it is. */
export function IngredientColumns() {
  const t = useT();
  return (
    <div className="hidden border-b border-line py-2 text-xs font-semibold text-muted @4xl:block" aria-hidden="true">
      <div className={INGREDIENT_GRID}>
        <span>{t('ingredients.category')}</span>
        <span className="col-start-3">{t('ingredients.name')}</span>
        <span title={t('ingredients.stapleHelp')}>{t('ingredients.staple')}</span>
        <span>{t('ingredients.product')}</span>
      </div>
    </div>
  );
}
