import { useIngredients } from '@/shared/api/use-ingredients';
import { useT } from '@/shared/i18n/use-i18n';
import { PageHeader } from '@/shared/ui/page-header';
import { QueryState } from '@/shared/ui/query-state';
import { IngredientList } from './ingredient-list';

export function IngredientsPage() {
  const t = useT();
  const ingredients = useIngredients();
  return (
    <div>
      <PageHeader title={t('ingredients.title')} />
      <QueryState query={ingredients}>{(list) => <IngredientList ingredients={list} />}</QueryState>
    </div>
  );
}
