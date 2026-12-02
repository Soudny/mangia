import { useT } from '@/shared/i18n/use-i18n';
import type { DishDetails } from '@mangia/contracts/dishes';
import { versionStatusClass } from '../model/version-status-styles';

type Props = { dish: DishDetails; selectedId: number | null; onSelect: (versionId: number) => void };

export function VersionList({ dish, selectedId, onSelect }: Props) {
  const t = useT();
  return (
    <nav aria-label={t('versions.title')}>
      <h2 className="mb-2 text-sm font-semibold text-muted">{t('versions.title')}</h2>
      <ul className="space-y-1">
        {dish.versions.map((version) => (
          <li key={version.id}>
            <button
              type="button"
              onClick={() => {
                onSelect(version.id);
              }}
              className={`w-full rounded-md border px-3 py-2 text-left text-sm ${
                version.id === selectedId ? 'border-basil bg-basil-soft' : 'border-transparent hover:bg-paper'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold">{version.name}</span>
                {version.isMain ? <span className="shrink-0 text-xs font-semibold text-basil">★ {t('versions.main')}</span> : null}
              </div>
              <span className={`mt-1 inline-block rounded-full border px-1.5 text-[11px] ${versionStatusClass[version.status]}`}>
                {t(`status.${version.status}`)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">{t('versions.mainHelp')}</p>
    </nav>
  );
}
