import { useT } from '@/shared/i18n/use-i18n';
import type { DishListItem } from '@mangia/contracts/dishes';
import type { CourseGroup } from '../model/menu-dishes';
import { AddDishSelect } from './add-dish-select';
import { MenuDishRow } from './menu-dish-row';

type Props = {
  groups: CourseGroup[];
  available: DishListItem[];
  onAdd: (dishId: number) => void;
  onMove: (dishId: number, by: -1 | 1) => void;
  onRemove: (dishId: number) => void;
};

export function MenuDishesEditor({ groups, available, onAdd, onMove, onRemove }: Props) {
  const t = useT();
  return (
    <section>
      <h2 className="mb-1 font-semibold">{t('menus.layout')}</h2>
      <p className="mb-3 text-xs text-muted">{t('menus.byCourse')}</p>
      <div className="space-y-5">
        {groups.length === 0 ? <p className="text-sm text-muted">{t('menus.noDishes')}</p> : null}
        {groups.map((group) => (
          <div key={group.course ?? 'other'}>
            <h3 className="mb-1.5 text-sm font-semibold text-basil">{group.course ? t(`courses.${group.course}`) : t('courses.other')}</h3>
            {group.course === null ? <p className="mb-1.5 text-xs text-muted">{t('menus.otherHelp')}</p> : null}
            <div className="space-y-1.5">
              {group.items.map((dish, index) => (
                <MenuDishRow
                  key={dish.id}
                  name={dish.name}
                  isFirst={index === 0}
                  isLast={index === group.items.length - 1}
                  onMove={(by) => {
                    onMove(dish.id, by);
                  }}
                  onRemove={() => {
                    onRemove(dish.id);
                  }}
                />
              ))}
            </div>
          </div>
        ))}
        <AddDishSelect dishes={available} onAdd={onAdd} />
      </div>
    </section>
  );
}
