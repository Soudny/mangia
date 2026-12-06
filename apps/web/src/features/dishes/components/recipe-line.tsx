import { useT } from '@/shared/i18n/use-i18n';
import type { LineView } from '@mangia/contracts/dishes';
import type { JudgedInDish } from '../model/ingredient-verdicts';
import type { StoreBoughtPairs } from '../model/store-bought-pairs';
import { LineAmount } from './line-amount';
import { RecipeLineName } from './recipe-line-name';

type Props = { line: LineView; pairs: StoreBoughtPairs; verdicts?: ReadonlyMap<number, JudgedInDish> };

/** One ingredient line as a cook reads it: amount, what, and how it can be had. */
export function RecipeLine({ line, pairs, verdicts }: Props) {
  const t = useT();
  return (
    <div className="relative">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <LineAmount quantity={line.quantity} unit={line.unit} />
        <RecipeLineName line={line} pairs={pairs} verdicts={verdicts} />
      </p>
      {line.kind === 'slot' ? (
        <p className="text-muted">{line.options.map((option) => `${option.ref.name} (${t(`tiers.${option.tier}`)})`).join(' · ')}</p>
      ) : null}
      {line.note ? <p className="text-xs text-muted">{line.note}</p> : null}
    </div>
  );
}
