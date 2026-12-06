import { useT } from '@/shared/i18n/use-i18n';
import type { SharedRecipe } from '@mangia/contracts/dishes';
import { SharedRecipeActions, type SharedReader } from '../components/shared-recipe-actions';
import { SharedRecipeIntro } from '../components/shared-recipe-intro';
import { SharedRecipeSection } from '../components/shared-recipe-section';

type Props = { recipe: SharedRecipe; reader: SharedReader; isSaving: boolean; saveError: unknown; onSave: () => void };

/** The shared recipe, then each homemade component it uses with its own recipe, linked from its lines. */
export function SharedRecipeBody({ recipe, reader, isSaving, saveError, onSave }: Props) {
  const t = useT();
  return (
    <article className="space-y-8">
      <SharedRecipeIntro recipe={recipe} />
      <SharedRecipeActions reader={reader} isSaving={isSaving} error={saveError} onSave={onSave} />
      <SharedRecipeSection version={recipe.recipe} />
      {recipe.components.length > 0 ? (
        <section className="space-y-6 border-t border-line pt-6">
          <h2 className="text-lg font-semibold">{t('sharedRecipe.components')}</h2>
          {recipe.components.map((component) => (
            <section key={component.id} id={`component-${String(component.id)}`} className="card scroll-mt-4 space-y-3 p-4">
              <h3 className="text-lg font-semibold">{component.name}</h3>
              <SharedRecipeSection version={component} />
            </section>
          ))}
        </section>
      ) : null}
    </article>
  );
}
