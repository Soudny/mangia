import { useT } from '@/shared/i18n/use-i18n';
import { StartAheadChip } from '@/shared/ui/start-ahead-chip';
import type { SharedRecipeVersion } from '@mangia/contracts/dishes';
import { RecipeMethod } from './recipe-method';
import { SharedLine } from './shared-line';

type Props = { version: SharedRecipeVersion };

/** A recipe's servings, ingredients and method, side by side on a wide screen. */
export function SharedRecipeSection({ version }: Props) {
  const t = useT();
  const hasFacts = version.servings !== null || version.makeAheadMinutes !== null;
  return (
    <div className="space-y-4">
      {hasFacts ? (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {version.servings === null ? null : <span>{t('versions.serves', { count: version.servings })}</span>}
          {version.makeAheadMinutes === null ? null : <StartAheadChip minutes={version.makeAheadMinutes} />}
        </div>
      ) : null}
      <div className="grid gap-8 md:grid-cols-[minmax(14rem,20rem)_1fr]">
        <section aria-label={t('versions.ingredients')}>
          <h3 className="mb-1 font-semibold">{t('versions.ingredients')}</h3>
          <ul>
            {version.lines.map((line, index) => (
              <SharedLine key={`${line.kind}-${String(index)}`} line={line} />
            ))}
          </ul>
        </section>
        {version.instructions.trim() ? (
          <RecipeMethod instructions={version.instructions} />
        ) : (
          <p className="text-sm text-muted">{t('versions.noInstructions')}</p>
        )}
      </div>
    </div>
  );
}
