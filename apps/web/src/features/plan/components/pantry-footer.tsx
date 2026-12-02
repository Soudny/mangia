import { useT } from '@/shared/i18n/use-i18n';

type Props = { count: number; isDirty: boolean; isSaving: boolean; onSave: () => void };

export function PantryFooter({ count, isDirty, isSaving, onSave }: Props) {
  const t = useT();
  return (
    <div className="sticky bottom-0 mt-6 flex items-center gap-3 border-t border-line bg-paper py-3">
      <button type="button" className="btn-primary" disabled={!isDirty || isSaving} onClick={onSave}>
        {isSaving ? t('common.saving') : t('common.save')}
      </button>
      <span className="text-sm text-muted">{t('pantry.count', { count })}</span>
      {isDirty ? <span className="text-sm text-muted">· {t('pantry.unsaved')}</span> : null}
    </div>
  );
}
