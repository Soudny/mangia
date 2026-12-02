import { useState, type ReactNode } from 'react';
import { useT } from '../i18n/use-i18n';

type Props = {
  onConfirm: () => void;
  children: ReactNode;
  className?: string;
  isDisabled?: boolean;
};

export function ConfirmButton({ onConfirm, children, className = 'btn-danger', isDisabled = false }: Props) {
  const t = useT();
  const [isAsking, setIsAsking] = useState(false);
  if (!isAsking) {
    return (
      <button
        type="button"
        className={className}
        disabled={isDisabled}
        onClick={() => {
          setIsAsking(true);
        }}
      >
        {children}
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <span className="text-sm text-muted">{t('common.confirmDelete')}</span>
      <button
        type="button"
        className="btn-danger"
        onClick={() => {
          setIsAsking(false);
          onConfirm();
        }}
      >
        {t('common.yesDelete')}
      </button>
      <button
        type="button"
        className="btn-ghost"
        onClick={() => {
          setIsAsking(false);
        }}
      >
        {t('common.cancel')}
      </button>
    </span>
  );
}
