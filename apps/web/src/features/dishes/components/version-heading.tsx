import { useT } from '@/shared/i18n/use-i18n';
import type { VersionDetails } from '@mangia/contracts/dishes';
import { versionStatusClass } from '../model/version-status-styles';

type Props = { version: VersionDetails };

export function VersionHeading({ version }: Props) {
  const t = useT();
  const facts = [
    version.servings === null ? null : t('versions.serves', { count: version.servings }),
    version.parentVersionName ? t('versions.copiedFrom', { name: version.parentVersionName }) : null,
  ].filter((fact) => fact !== null);
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold tracking-tight">{version.name}</h2>
        {version.isMain ? <span className="text-xs font-semibold text-basil">★ {t('versions.main')}</span> : null}
        <span className={`rounded-full border px-1.5 text-[11px] ${versionStatusClass[version.status]}`}>
          {t(`status.${version.status}`)}
        </span>
      </div>
      {facts.length > 0 ? <p className="mt-1 text-sm text-muted">{facts.join(' · ')}</p> : null}
    </div>
  );
}
