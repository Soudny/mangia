import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';

type Props = {
  canMakeMain: boolean;
  canDelete: boolean;
  isBusy: boolean;
  onEdit: () => void;
  onMakeMain: () => void;
  onTryVariation: () => void;
  onDelete: () => void;
};

export function VersionActions({ canMakeMain, canDelete, isBusy, onEdit, onMakeMain, onTryVariation, onDelete }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="btn-primary" onClick={onEdit}>
        {t('versions.edit')}
      </button>
      {canMakeMain ? (
        <button type="button" className="btn-secondary" onClick={onMakeMain}>
          ★ {t('versions.makeMain')}
        </button>
      ) : null}
      <button type="button" className="btn-secondary" disabled={isBusy} onClick={onTryVariation}>
        {t('versions.variation')}
      </button>
      {canDelete ? <ConfirmButton onConfirm={onDelete}>{t('versions.deleteVersion')}</ConfirmButton> : null}
    </div>
  );
}
