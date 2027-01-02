import { Link, useNavigate, useSearchParams } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { PageHeader } from '@/shared/ui/page-header';
import type { DishKind } from '@mangia/contracts/cookbook';
import { DeletedBeforeNotice } from '../components/deleted-before-notice';
import { NewDishStartChoices } from '../components/new-dish-start';
import { RecipeSourceFields } from '../components/recipe-source-fields';
import { useNewDishForm } from '../hooks/use-new-dish-form';
import { useRecipeSource } from '../hooks/use-recipe-source';
import { dishesPath, newDishPath, toNewDishStart, type NewDishStart } from '../model/dishes-path';
import { NewDishForm } from './new-dish-form';

/**
 * A new dish or component: the cook picks how to start (a link, or a recipe they paste), and the read recipe fills in
 * a form for them to check. Opened at the check with nothing read, as after a reload, it asks how to start.
 */
export function NewDishPage() {
  const t = useT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const kind: DishKind = params.get('kind') === 'component' ? 'component' : 'dish';
  const asked = toNewDishStart(params.get('start'));
  const form = useNewDishForm(kind);
  const go = (next: NewDishStart) => {
    void navigate(newDishPath(kind, next));
  };
  const source = useRecipeSource(asked === 'text' ? 'text' : 'url', (draft, sourceUrl) => {
    form.fillFromDraft(draft, sourceUrl);
    go('check');
  });
  const start = asked === 'check' && !source.isFilled ? 'choose' : asked;
  const back = () => {
    source.reset();
    go('choose');
  };
  return (
    <div className="max-w-3xl">
      <Link to={dishesPath(kind)} className="text-sm text-muted hover:text-ink">
        ← {t('dishes.title')}
      </Link>
      <div className="mt-2">
        <PageHeader title={t(kind === 'dish' ? 'dishes.newDish' : 'dishes.newComponent')} />
      </div>
      {start === 'choose' ? (
        <>
          <p className="mb-4 text-muted">{t('newDish.howToStart')}</p>
          <NewDishStartChoices onStart={go} />
        </>
      ) : null}
      {start === 'url' || start === 'text' ? (
        <RecipeSourceFields
          mode={start}
          url={source.url}
          onUrlChange={source.changeUrl}
          text={source.text}
          onTextChange={source.changeText}
          language={source.language}
          onLanguageChange={source.changeLanguage}
          adjustments={source.adjustments}
          onAdjustmentsChange={source.changeAdjustments}
          canRead={source.canRead}
          isReading={source.isReading}
          onRead={source.read}
          onBack={back}
        >
          <DeletedBeforeNotice deleted={source.deletedBefore} onReadAnyway={source.readAnyway} />
          <ErrorAlert error={source.error} />
        </RecipeSourceFields>
      ) : null}
      {start === 'check' ? (
        <NewDishForm
          kind={kind}
          form={form}
          onCancel={() => {
            void navigate(dishesPath(kind));
          }}
        />
      ) : null}
    </div>
  );
}
