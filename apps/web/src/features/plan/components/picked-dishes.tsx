import { useT } from '@/shared/i18n/use-i18n';
import type { DishPick, DishVersion } from '../model/dish-picks';
import { PickedDishRow } from './picked-dish-row';

type Props = {
  picks: readonly DishPick[];
  nameOf: (dishId: number) => string;
  versionsOf: (dishId: number) => DishVersion[];
  onVersionChange: (dishId: number, versionId: number | null) => void;
  isCreating: boolean;
  onPortionsChange: (dishId: number, portions: number) => void;
  onRemove: (dishId: number) => void;
  onClear: () => void;
  onPlan: () => void;
};

export function PickedDishes({
  picks,
  nameOf,
  versionsOf,
  onVersionChange,
  isCreating,
  onPortionsChange,
  onRemove,
  onClear,
  onPlan,
}: Props) {
  const t = useT();
  return (
    <section className="card space-y-3 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">{t('cook.yourPicks')}</h2>
        {picks.length > 0 ? (
          <button type="button" className="text-sm text-muted hover:underline" onClick={onClear}>
            {t('cook.clearSelection')}
          </button>
        ) : null}
      </div>
      {picks.length === 0 ? (
        <p className="text-sm text-muted">{t('cook.pickHelp')}</p>
      ) : (
        <>
          <ul className="space-y-2">
            {picks.map((pick) => (
              <PickedDishRow
                key={pick.dishId}
                name={nameOf(pick.dishId)}
                portions={pick.portions}
                versions={versionsOf(pick.dishId)}
                versionId={pick.versionId}
                onVersionChange={(versionId) => {
                  onVersionChange(pick.dishId, versionId);
                }}
                onPortionsChange={(portions) => {
                  onPortionsChange(pick.dishId, portions);
                }}
                onRemove={() => {
                  onRemove(pick.dishId);
                }}
              />
            ))}
          </ul>
          <button type="button" className="btn-primary w-full" disabled={isCreating} onClick={onPlan}>
            {t('cook.planShopping')}
          </button>
        </>
      )}
    </section>
  );
}
