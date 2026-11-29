import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { useT } from '../../i18n/i18n';
import { ConfirmButton } from '../../ui/ConfirmButton';
import { Alert } from '../../ui/Field';

export function publicMenuUrl(slug: string): string {
  return `${window.location.origin}/m/${slug}`;
}

/** QR code and link controls for a menu. */
export function SharePanel({
  slug,
  menuName,
  isPublic,
  onNewLink,
}: {
  slug: string;
  menuName: string;
  isPublic: boolean;
  onNewLink: () => void;
}) {
  const t = useT();
  const url = publicMenuUrl(slug);
  const [svg, setSvg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(url, { type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: { dark: '#22302a', light: '#ffffff' } }).then(
      (s) => !cancelled && setSvg(s),
    );
    return () => {
      cancelled = true;
    };
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the link is selectable */
    }
  }

  function download() {
    if (!svg) return;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${menuName.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase() || 'menu'}-qr.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <section className="card space-y-4 p-4">
      <h2 className="font-semibold">{t('menus.share')}</h2>
      {!isPublic && <Alert kind="info">{t('menus.hiddenWarning')}</Alert>}
      <div className="mx-auto w-48 overflow-hidden rounded-lg border border-line bg-white p-1" aria-label="QR">
        {svg ? <div className="[&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="aspect-square" />}
      </div>
      <div>
        <label className="label" htmlFor="share-link">
          {t('menus.link')}
        </label>
        <input id="share-link" className="input font-mono text-sm" readOnly value={url} onFocus={(e) => e.target.select()} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={copy}>
          {copied ? t('menus.copied') : t('menus.copy')}
        </button>
        <button type="button" className="btn-secondary" onClick={download} disabled={!svg}>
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
        <p className="mt-1 text-xs text-ink-soft">{t('menus.newLinkHelp')}</p>
      </div>
    </section>
  );
}
