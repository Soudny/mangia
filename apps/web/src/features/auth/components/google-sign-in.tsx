import { useT } from '@/shared/i18n/use-i18n';
import { GoogleMark } from './google-mark';

type Props = { onSignIn: () => void };

export function GoogleSignIn({ onSignIn }: Props) {
  const t = useT();
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />
        {t('auth.or')}
        <span className="h-px flex-1 bg-line" />
      </div>
      <button type="button" className="btn-secondary w-full" onClick={onSignIn}>
        <GoogleMark /> {t('auth.google')}
      </button>
    </>
  );
}
