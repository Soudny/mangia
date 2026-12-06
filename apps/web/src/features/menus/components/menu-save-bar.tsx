import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';

type Props = { isDirty: boolean; isSaving: boolean; onSave: () => void; onDelete: () => void };

export function MenuSaveBar({ isDirty, isSaving, onSave, onDelete }: Props) {
  const t = useT();
  return (
    <div className="sticky bottom-(--tabbar-h) md:bottom-0 flex flex-wrap items-center gap-3 border-t border-line bg-paper py-3">
      <button type="button" className="btn-primary" disabled={!isDirty || isSaving} onClick={onSave}>
        {isSaving ? t('common.saving') : t('menus.saveLayout')}
      </button>
      {isDirty ? <span className="text-sm text-muted">{t('menus.unsaved')}</span> : null}
      <span className="flex-1" />
      <ConfirmButton onConfirm={onDelete}>{t('menus.deleteMenu')}</ConfirmButton>
    </div>
  );
}
