import { useT } from '../i18n/use-i18n';

type Props = { url: string | null | undefined };

/** A store product's photo, or an empty frame while it loads or when there is none. */
export function ProductPhoto({ url }: Props) {
  const t = useT();
  const frame = 'flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-white';
  if (url) {
    return (
      <div className={frame}>
        <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-contain" />
      </div>
    );
  }
  return (
    <div className={frame}>
      {url === null ? <span className="px-1 text-center text-[10px] leading-tight text-muted">{t('prices.noPhoto')}</span> : null}
    </div>
  );
}
