import { useT } from '@/shared/i18n/use-i18n';
import { tierClass } from '@/shared/ui/tier-styles';
import type { DishSuggestion } from '@mangia/contracts/plan';

type Props = { dish: DishSuggestion };

export function SuggestionStatus({ dish }: Props) {
  const t = useT();
  return (
    <>
      {dish.isCookable ? (
        <span className="chip border-basil/50 bg-basil-soft text-ink">{t('cook.cookable')}</span>
      ) : (
        <span className="chip">{t('cook.missingCount', { count: dish.missing.length })}</span>
      )}
      <span className={`chip ${tierClass[dish.quality]}`}>{t(`tiers.${dish.quality}`)}</span>
    </>
  );
}
