import { useT } from '@/shared/i18n/use-i18n';
import type { DishListItem } from '@mangia/contracts/dishes';
import { moveTargets, type DraftLayout } from '../model/draft-layout';
import type { LayoutActions } from '../model/layout-actions';
import { bucketDishIds } from '../model/layout-moves';
import { AddDishSelect } from './add-dish-select';
import { MenuDishRow } from './menu-dish-row';

type Props = {
  layout: DraftLayout;
  bucket: number;
  dishNames: ReadonlyMap<number, string>;
  available: DishListItem[];
  actions: LayoutActions;
};

export function DishBucket({ layout, bucket, dishNames, available, actions }: Props) {
  const t = useT();
  const dishIds = bucketDishIds(layout, bucket);
  const targets = moveTargets(layout, bucket, t('menus.outsideSections'));
  return (
    <div className="space-y-1.5">
      {dishIds.length === 0 ? <p className="px-1 text-sm text-muted">{t('menus.noDishes')}</p> : null}
      {dishIds.map((dishId, index) => (
        <MenuDishRow
          key={dishId}
          name={dishNames.get(dishId) ?? '…'}
          targets={targets}
          isFirst={index === 0}
          isLast={index === dishIds.length - 1}
          onMoveTo={(to) => {
            actions.moveDishTo(bucket, dishId, to);
          }}
          onMove={(by) => {
            actions.moveDish(bucket, index, by);
          }}
          onRemove={() => {
            actions.removeDish(bucket, dishId);
          }}
        />
      ))}
      <AddDishSelect
        dishes={available}
        onAdd={(dishId) => {
          actions.addDish(bucket, dishId);
        }}
      />
    </div>
  );
}
