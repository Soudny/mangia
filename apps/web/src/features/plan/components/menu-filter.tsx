import { useT } from '@/shared/i18n/use-i18n';

type Props = {
  menus: readonly { id: number; name: string }[];
  menuId: number | undefined;
  onChange: (menuId: string) => void;
};

export function MenuFilter({ menus, menuId, onChange }: Props) {
  const t = useT();
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <label className="text-sm text-muted" htmlFor="cook-menu">
        {t('cook.filterMenu')}
      </label>
      <select
        id="cook-menu"
        className="input w-full sm:w-auto"
        value={menuId ?? ''}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        <option value="">{t('cook.allDishes')}</option>
        {menus.map((menu) => (
          <option key={menu.id} value={menu.id}>
            {t('cook.onMenu', { menu: menu.name })}
          </option>
        ))}
      </select>
    </div>
  );
}
