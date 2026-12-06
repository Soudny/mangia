import { useT } from '@/shared/i18n/use-i18n';
import { MAX_PORTIONS } from '@mangia/contracts/plan';
import type { DishVersion } from '../model/dish-picks';
import { VersionSelect } from './version-select';

type Props = {
  name: string;
  portions: number;
  versions: readonly DishVersion[];
  versionId: number | null;
  onPortionsChange: (portions: number) => void;
  onVersionChange: (versionId: number | null) => void;
  onRemove: () => void;
};

export function PickedDishRow({ name, portions, versions, versionId, onPortionsChange, onVersionChange, onRemove }: Props) {
  const t = useT();
  return (
    <li className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <label className="flex items-center gap-1 text-sm text-muted">
          <input
            type="number"
            min={1}
            max={MAX_PORTIONS}
            className="input num w-16 py-1 text-base"
            aria-label={t('cook.portionsFor', { name })}
            value={portions}
            onChange={(event) => {
              onPortionsChange(Number(event.target.value));
            }}
          />
          {t('cook.portions')}
        </label>
        <button type="button" className="btn-ghost px-2 py-1 text-danger" aria-label={t('common.remove')} onClick={onRemove}>
          ✕
        </button>
      </div>
      {versions.length > 1 ? <VersionSelect name={name} versions={versions} versionId={versionId} onChange={onVersionChange} /> : null}
    </li>
  );
}
