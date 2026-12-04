import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { StartAheadChip } from '@/shared/ui/start-ahead-chip';
import type { DishSuggestion } from '@mangia/contracts/plan';
import { problemText } from '../model/problem-text';
import { SuggestionDetails } from './suggestion-details';
import { SuggestionStatus } from './suggestion-status';

type Props = { dish: DishSuggestion; isSelected: boolean; onToggle: () => void };

export function SuggestionRow({ dish, isSelected, onToggle }: Props) {
  const t = useT();
  return (
    <li className={`card flex items-start gap-3 p-3 ${isSelected ? 'border-basil' : ''}`}>
      <input
        type="checkbox"
        className="mt-1.5"
        checked={isSelected}
        onChange={onToggle}
        aria-label={t('cook.select')}
        disabled={dish.problem !== null}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/dishes/${String(dish.id)}`} className="font-semibold hover:text-basil">
            {dish.name}
          </Link>
          {dish.problem ? null : <SuggestionStatus dish={dish} />}
          <StartAheadChip minutes={dish.leadMinutes} />
        </div>
        {dish.problem ? <p className="mt-1 text-sm text-danger">{problemText(t, dish.problem)}</p> : <SuggestionDetails dish={dish} />}
      </div>
    </li>
  );
}
