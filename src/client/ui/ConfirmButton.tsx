import { useState, type ReactNode } from 'react';
import { useT } from '../i18n/i18n';

/** A delete-style button that asks "Really?" inline before acting. */
export function ConfirmButton({
  onConfirm,
  children,
  className = 'btn-danger',
  disabled,
}: {
  onConfirm: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const t = useT();
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className={className} disabled={disabled} onClick={() => setAsking(true)}>
        {children}
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <span className="text-sm text-ink-soft">{t('common.confirmDelete')}</span>
      <button type="button" className="btn-danger" onClick={() => (setAsking(false), onConfirm())}>
        {t('common.yesDelete')}
      </button>
      <button type="button" className="btn-ghost" onClick={() => setAsking(false)}>
        {t('common.cancel')}
      </button>
    </span>
  );
}
