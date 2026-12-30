import { useT } from '@/shared/i18n/use-i18n';

type Props = { isDirty: boolean; isSaving: boolean; isDisabled?: boolean; onSave: () => void; onDone: () => void };

export function SaveBar({ isDirty, isSaving, isDisabled = false, onSave, onDone }: Props) {
  const t = useT();
  return (
    <div className="sticky bottom-(--tabbar-h) md:bottom-0 flex items-center gap-3 border-t border-line bg-paper py-3">
      <button type="button" className="btn-primary" disabled={!isDirty || isSaving || isDisabled} onClick={onSave}>
        {isSaving ? t('common.saving') : t('common.save')}
      </button>
      <button type="button" className="btn-ghost" disabled={isSaving} onClick={onDone}>
        {isDirty ? t('versions.discard') : t('versions.backToRecipe')}
      </button>
      {isDirty ? <span className="text-sm text-muted">{t('versions.unsaved')}</span> : null}
    </div>
  );
}
