import { useDishes } from '@/shared/api/use-dishes';
import { useIngredients } from '@/shared/api/use-ingredients';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { PageHeader } from '@/shared/ui/page-header';
import { Spinner } from '@/shared/ui/spinner';
import { usePantry } from '../api/use-pantry';
import { pantryVersion } from '../model/pantry-ingredients';
import { PantryEditor } from './pantry-editor';

export function PantryPage() {
  const t = useT();
  const ingredients = useIngredients();
  const components = useDishes('component');
  const pantry = usePantry();

  if (ingredients.isPending || pantry.isPending || components.isPending) return <Spinner label={t('common.loading')} />;
  if (ingredients.isError || pantry.isError || components.isError)
    return <ErrorAlert error={ingredients.error ?? pantry.error ?? components.error} />;

  return (
    <div className="max-w-4xl">
      <PageHeader title={t('pantry.title')} />
      <p className="mb-4 text-muted">{t('pantry.help')}</p>
      <PantryEditor key={pantryVersion(pantry.data)} pantry={pantry.data} ingredients={ingredients.data} components={components.data} />
    </div>
  );
}
