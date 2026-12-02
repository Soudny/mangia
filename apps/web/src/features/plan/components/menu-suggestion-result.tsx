import { useT } from '@/shared/i18n/use-i18n';
import type { MenuSuggestion } from '@mangia/contracts/plan';
import { joinNames } from '../model/shopping-result-view';

type Props = { suggestion: MenuSuggestion; onSelect: (dishIds: number[]) => void };

export function MenuSuggestionResult({ suggestion, onSelect }: Props) {
  const t = useT();
  return (
    <div className="space-y-2 text-sm">
      <ol className="list-decimal space-y-1 pl-5">
        {suggestion.picks.map((pick) => (
          <li key={pick.id}>
            <span className="font-semibold">{pick.name}</span>
            {pick.newToBuy.length > 0 ? <span className="text-muted"> · +{joinNames(pick.newToBuy)}</span> : null}
          </li>
        ))}
      </ol>
      <p>
        <span className="font-semibold">{t('cook.toBuy')}: </span>
        {suggestion.toBuy.length > 0 ? joinNames(suggestion.toBuy) : t('cook.nothingToBuy')}
      </p>
      {suggestion.picks.length > 0 ? (
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            onSelect(suggestion.picks.map((pick) => pick.id));
          }}
        >
          {t('cook.selectThese')}
        </button>
      ) : null}
    </div>
  );
}
