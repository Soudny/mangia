import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';

type Props = {
  canMakeMain: boolean;
  canDelete: boolean;
  isDisabled: boolean;
  onMakeMain: () => void;
  onTryVariation: () => void;
  onDelete: () => void;
};

export function VersionActions({ canMakeMain, canDelete, isDisabled, onMakeMain, onTryVariation, onDelete }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      {canMakeMain ? (
        <button type="button" className="btn-secondary" disabled={isDisabled} onClick={onMakeMain}>
          ★ {t('versions.makeMain')}
        </button>
      ) : null}
      <button type="button" className="btn-secondary" disabled={isDisabled} onClick={onTryVariation}>
        {t('versions.variation')}
      </button>
      {canDelete ? <ConfirmButton onConfirm={onDelete}>{t('versions.deleteVersion')}</ConfirmButton> : null}
    </div>
  );
}
