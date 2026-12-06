import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { LineView } from '@mangia/contracts/dishes';
import { dishPath } from '../model/dishes-path';
import type { JudgedInDish } from '../model/ingredient-verdicts';
import type { StoreBoughtPairs } from '../model/store-bought-pairs';
import { VerdictMark } from './verdict-mark';

type Props = { line: LineView; pairs: StoreBoughtPairs; verdicts?: ReadonlyMap<number, JudgedInDish> };

/**
 * What a line uses: a choice's name, a component to make (linked), or an ingredient with a way to make it and how
 * store products of it worked in this dish.
 */
export function RecipeLineName({ line, pairs, verdicts }: Props) {
  const t = useT();
  if (line.kind === 'slot') return <span className="font-semibold">{line.slotName}:</span>;
  if (line.ref.type === 'component') {
    return (
      <>
        <Link to={dishPath(line.ref.id)} className="font-semibold text-basil hover:underline">
          {line.ref.name}
        </Link>
        <span className="chip">{t('versions.homemade')}</span>
      </>
    );
  }
  const madeAs = pairs.madeAs.get(line.ref.id);
  const judged = verdicts?.get(line.ref.id);
  return (
    <>
      <span>{line.ref.name}</span>
      {judged ? <VerdictMark name={line.ref.name} products={judged} /> : null}
      {madeAs ? (
        <Link to={dishPath(madeAs.id)} className="text-xs text-muted hover:text-basil hover:underline">
          {t('versions.orMakeIt')}
        </Link>
      ) : null}
    </>
  );
}
