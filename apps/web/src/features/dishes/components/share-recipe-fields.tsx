import { useT } from '@/shared/i18n/use-i18n';

type Props = {
  isPublic: boolean;
  /** The link, once the recipe has been shared. */
  url: string | null;
  isBusy: boolean;
  isCopied: boolean;
  onToggle: (isPublic: boolean) => void;
  onCopy: () => void;
};

/** The switch that makes a recipe public, and its link to copy or open while it is. */
export function ShareRecipeFields({ isPublic, url, isBusy, isCopied, onToggle, onCopy }: Props) {
  const t = useT();
  return (
    <div className="space-y-4">
      <div>
        <label className="flex items-center gap-3 font-semibold">
          <input
            type="checkbox"
            role="switch"
            className="size-4"
            aria-describedby="recipe-share-help"
            checked={isPublic}
            disabled={isBusy}
            onChange={(event) => {
              onToggle(event.target.checked);
            }}
          />
          {t('share.toggle')}
        </label>
        <p id="recipe-share-help" className="mt-1 ml-7 text-sm text-muted">
          {t('share.help')}
        </p>
      </div>
      {isPublic && url ? (
        <div className="space-y-2">
          <label className="label" htmlFor="recipe-share-link">
            {t('share.link')}
          </label>
          <input
            id="recipe-share-link"
            className="input font-mono text-sm"
            readOnly
            value={url}
            onFocus={(event) => {
              event.target.select();
            }}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={onCopy}>
              {isCopied ? t('share.copied') : t('share.copy')}
            </button>
            <a href={url} target="_blank" rel="noreferrer" className="btn-ghost">
              {t('share.open')} ↗
            </a>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted">{t('share.off')}</p>
      )}
    </div>
  );
}
