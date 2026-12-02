import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { DishCountForm } from '../components/dish-count-form';
import { MenuSuggestionResult } from '../components/menu-suggestion-result';
import { useMenuSuggester } from '../hooks/use-menu-suggester';

type Props = { menuId: number | undefined; onSelect: (dishIds: number[]) => void };

export function MenuSuggester({ menuId, onSelect }: Props) {
  const t = useT();
  const { count, setCount, suggest, suggestion } = useMenuSuggester(menuId);
  return (
    <section className="card space-y-3 p-4">
      <h2 className="font-semibold">{t('cook.suggestMenu')}</h2>
      <p className="text-xs text-muted">{t('cook.suggestHelp')}</p>
      <DishCountForm count={count} isPending={suggestion.isFetching} onCountChange={setCount} onSuggest={suggest} />
      <ErrorAlert error={suggestion.error} />
      {suggestion.data ? <MenuSuggestionResult suggestion={suggestion.data} onSelect={onSelect} /> : null}
    </section>
  );
}
