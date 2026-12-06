import { useT } from '@/shared/i18n/use-i18n';
import type { DishVersion } from '../model/dish-picks';

type Props = {
  name: string;
  versions: readonly DishVersion[];
  versionId: number | null;
  onChange: (versionId: number | null) => void;
};

/** Which version of a picked dish gets cooked: its main one unless the cook picks a variation. */
export function VersionSelect({ name, versions, versionId, onChange }: Props) {
  const t = useT();
  const main = versions.find((version) => version.isMain);
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      {t('cook.version')}
      <select
        className="input min-w-0 flex-1 py-1 text-sm"
        aria-label={t('cook.versionFor', { name })}
        value={String(versionId ?? main?.id ?? '')}
        onChange={(event) => {
          const id = Number(event.target.value);
          onChange(id === main?.id ? null : id);
        }}
      >
        {versions.map((version) => (
          <option key={version.id} value={version.id}>
            {version.isMain ? t('cook.mainVersion', { name: version.name }) : version.name}
          </option>
        ))}
      </select>
    </label>
  );
}
