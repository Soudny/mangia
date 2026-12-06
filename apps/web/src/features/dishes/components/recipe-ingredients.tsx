import { useT } from '@/shared/i18n/use-i18n';
import type { LineView } from '@mangia/contracts/dishes';
import type { JudgedInDish } from '../model/ingredient-verdicts';
import { keyed } from '../model/keyed';
import type { StoreBoughtPairs } from '../model/store-bought-pairs';
import type { IngredientsDiff, LineDiff } from '../model/version-diff';
import { ChangeMark } from './change-mark';
import { RecipeLine } from './recipe-line';

/** How the lines compare with the version this one was copied from, and that version's name. */
export type IngredientsComparison = { diff: IngredientsDiff; originalName: string };

type Props = {
  lines: LineView[];
  pairs: StoreBoughtPairs;
  comparison?: IngredientsComparison | null;
  /** How store products of each ingredient worked in the dish, from its reviews. */
  verdicts?: ReadonlyMap<number, JudgedInDish>;
};

const lineKey = (line: LineView) => (line.kind === 'item' ? `${line.ref.type}-${String(line.ref.id)}` : `slot-${line.slotName}`);

export function RecipeIngredients({ lines, pairs, comparison, verdicts }: Props) {
  const t = useT();
  const diffed: LineDiff[] = comparison?.diff.lines ?? lines.map((line) => ({ change: 'same', line }));
  const removed = comparison?.diff.removed ?? [];
  const originalName = comparison?.originalName ?? '';
  return (
    <section aria-label={t('versions.ingredients')}>
      <h3 className="mb-2 font-semibold">{t('versions.ingredients')}</h3>
      {lines.length === 0 && removed.length === 0 ? (
        <p className="text-sm text-muted">{t('versions.noLines')}</p>
      ) : (
        <ul className="divide-y divide-line text-sm">
          {keyed(diffed, (entry) => lineKey(entry.line)).map(({ key, item: entry }) => (
            <li key={key} className="py-1.5">
              {entry.change === 'same' ? (
                <RecipeLine line={entry.line} pairs={pairs} verdicts={verdicts} />
              ) : (
                <ChangeMark
                  change={entry.change}
                  tooltip={
                    entry.change === 'added' ? (
                      t('versionDiff.addedHelp', { name: originalName })
                    ) : (
                      <>
                        <p className="mb-1 font-semibold">{t('versionDiff.changedHelp', { name: originalName })}</p>
                        <RecipeLine line={entry.original} pairs={pairs} />
                      </>
                    )
                  }
                >
                  <RecipeLine line={entry.line} pairs={pairs} verdicts={verdicts} />
                </ChangeMark>
              )}
            </li>
          ))}
          {keyed(removed, lineKey).map(({ key, item: line }) => (
            <li key={`removed-${key}`} className="py-1.5">
              <ChangeMark change="removed" tooltip={t('versionDiff.removedHelp', { name: originalName })}>
                <RecipeLine line={line} pairs={pairs} />
              </ChangeMark>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
