import { useT } from '@/shared/i18n/use-i18n';

type Props = { originalName: string; hasDifferences: boolean; isShown: boolean; onToggle: () => void };

const SWATCHES = [
  { key: 'versionDiff.added', className: 'border-basil bg-basil-soft' },
  { key: 'versionDiff.changed', className: 'border-tag bg-tag/15' },
  { key: 'versionDiff.removed', className: 'border-danger/60 line-through' },
] as const;

/** Says what a variation is compared with, what the highlights mean, and lets the cook hide them. */
export function VersionDiffLegend({ originalName, hasDifferences, isShown, onToggle }: Props) {
  const t = useT();
  if (!hasDifferences) return <p className="text-sm text-muted">{t('versionDiff.same', { name: originalName })}</p>;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <span className="font-semibold">{t('versionDiff.comparedWith', { name: originalName })}</span>
      {isShown ? (
        <>
          <ul className="flex flex-wrap gap-2" aria-label={t('versionDiff.legend')}>
            {SWATCHES.map((swatch) => (
              <li key={swatch.key} className={`rounded-sm border-l-4 px-1.5 text-xs ${swatch.className}`}>
                {t(swatch.key)}
              </li>
            ))}
          </ul>
          <span className="text-muted">{t('versionDiff.hint', { name: originalName })}</span>
        </>
      ) : null}
      <button type="button" className="btn-ghost px-2 py-0.5 text-xs" onClick={onToggle}>
        {t(isShown ? 'versionDiff.hide' : 'versionDiff.show')}
      </button>
    </div>
  );
}
