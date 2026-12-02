import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import type { Suggestions } from '@mangia/contracts/plan';
import { SuggestionRow } from './suggestion-row';
import { UnlockHints } from './unlock-hints';

type Props = { suggestions: Suggestions; isSelected: (id: number) => boolean; onToggle: (id: number) => void };

export function SuggestionList({ suggestions, isSelected, onToggle }: Props) {
  const t = useT();
  return (
    <>
      {suggestions.hints.length > 0 ? <UnlockHints hints={suggestions.hints} /> : null}
      {suggestions.dishes.length === 0 ? (
        <EmptyState>{t('cook.noDishes')}</EmptyState>
      ) : (
        <ul className="space-y-2">
          {suggestions.dishes.map((dish) => (
            <SuggestionRow
              key={dish.id}
              dish={dish}
              isSelected={isSelected(dish.id)}
              onToggle={() => {
                onToggle(dish.id);
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}
