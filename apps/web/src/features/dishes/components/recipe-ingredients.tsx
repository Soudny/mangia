import { useT } from '@/shared/i18n/use-i18n';
import type { LineView } from '@mangia/contracts/dishes';
import { keyed } from '../model/keyed';
import type { StoreBoughtPairs } from '../model/store-bought-pairs';
import { RecipeLine } from './recipe-line';

type Props = { lines: LineView[]; pairs: StoreBoughtPairs };

const lineKey = (line: LineView) => (line.kind === 'item' ? `${line.ref.type}-${String(line.ref.id)}` : `slot-${line.slotName}`);

export function RecipeIngredients({ lines, pairs }: Props) {
  const t = useT();
  return (
    <section aria-label={t('versions.ingredients')}>
      <h3 className="mb-2 font-semibold">{t('versions.ingredients')}</h3>
      {lines.length === 0 ? (
        <p className="text-sm text-muted">{t('versions.noLines')}</p>
      ) : (
        <ul className="divide-y divide-line text-sm">
          {keyed(lines, lineKey).map(({ key, item: line }) => (
            <li key={key} className="py-1.5">
              <RecipeLine line={line} pairs={pairs} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
