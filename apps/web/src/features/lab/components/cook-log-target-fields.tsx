import type { UseFormRegister } from 'react-hook-form';
import { todayIso } from '@/shared/format/format-date';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishDetails, DishListItem } from '@mangia/contracts/dishes';

type Props = {
  dishes: DishListItem[] | null;
  dishId: number | null;
  dish: DishDetails | undefined;
  versionId: number | null;
  register: UseFormRegister<{ cookedAt: string }>;
  onPickDish: (dishId: number | null) => void;
  onPickVersion: (versionId: number) => void;
};

export function CookLogTargetFields({ dishes, dishId, dish, versionId, register, onPickDish, onPickVersion }: Props) {
  const t = useT();
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {dishes ? (
        <div>
          <label className="label" htmlFor="log-dish">
            {t('lab.dish')}
          </label>
          <select
            id="log-dish"
            className="input"
            value={dishId ?? ''}
            onChange={(event) => {
              onPickDish(event.target.value ? Number(event.target.value) : null);
            }}
          >
            <option value="">{t('lab.pickDish')}</option>
            {dishes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {dish ? (
        <div>
          <label className="label" htmlFor="log-version">
            {t('lab.version')}
          </label>
          <select
            id="log-version"
            className="input"
            value={versionId ?? ''}
            onChange={(event) => {
              onPickVersion(Number(event.target.value));
            }}
          >
            {dish.versions.map((version) => (
              <option key={version.id} value={version.id}>
                {version.name}
                {version.isMain ? ' ★' : ''}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div>
        <label className="label" htmlFor="log-date">
          {t('lab.cookedAt')}
        </label>
        <input id="log-date" type="date" className="input" max={todayIso()} {...register('cookedAt')} />
      </div>
    </div>
  );
}
