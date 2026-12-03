import { useT } from '@/shared/i18n/use-i18n';
import type { DishSuggestion } from '@mangia/contracts/plan';
import { joinNames } from '../model/shopping-result-view';

type Props = { dish: DishSuggestion };

export function SuggestionDetails({ dish }: Props) {
  const t = useT();
  return (
    <>
      {dish.missing.length > 0 ? (
        <p className="mt-1 text-sm text-muted">{t('cook.toBuyList', { items: joinNames(dish.missing) })}</p>
      ) : null}
      {dish.choices.length > 0 ? (
        <p className="mt-1 text-xs text-muted">
          {t('cook.using', { choices: dish.choices.map((choice) => `${choice.slotName}: ${choice.ref.name}`).join(' · ') })}
        </p>
      ) : null}
    </>
  );
}
