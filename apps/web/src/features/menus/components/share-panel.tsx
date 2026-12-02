import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { ConfirmButton } from '@/shared/ui/confirm-button';

type Props = {
  url: string;
  svg: string | null;
  isPublic: boolean;
  isCopied: boolean;
  onCopy: () => void;
  onDownload: () => void;
  onNewLink: () => void;
};

export function SharePanel({ url, svg, isPublic, isCopied, onCopy, onDownload, onNewLink }: Props) {
  const t = useT();
  return (
    <section className="card space-y-4 p-4">
      <h2 className="font-semibold">{t('menus.share')}</h2>
      {isPublic ? null : <Alert kind="info">{t('menus.hiddenWarning')}</Alert>}
      <div className="mx-auto w-48 overflow-hidden rounded-md border border-line bg-white p-1" aria-label="QR">
        {svg ? (
          <div className="[&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <div className="aspect-square" />
        )}
      </div>
      <div>
        <label className="label" htmlFor="share-link">
          {t('menus.link')}
        </label>
        <input
          id="share-link"
          className="input font-mono text-sm"
          readOnly
          value={url}
          onFocus={(event) => {
            event.target.select();
          }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={onCopy}>
          {isCopied ? t('menus.copied') : t('menus.copy')}
        </button>
        <button type="button" className="btn-secondary" onClick={onDownload} disabled={!svg}>
          {t('menus.downloadQr')}
        </button>
        <a href={url} target="_blank" rel="noreferrer" className="btn-ghost">
          {t('menus.openPublic')} ↗
        </a>
      </div>
      <div className="border-t border-line pt-3">
        <ConfirmButton className="btn-secondary" onConfirm={onNewLink}>
          {t('menus.newLink')}
        </ConfirmButton>
        <p className="mt-1 text-xs text-muted">{t('menus.newLinkHelp')}</p>
      </div>
    </section>
  );
}
