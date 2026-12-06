import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';

type Props = { isSaving: boolean; wasSaved: boolean; error: unknown; onSave: () => void };

export function SaveBar({ isSaving, wasSaved, error, onSave }: Props) {
  const t = useT();
  return (
    <div className="sticky bottom-(--tabbar-h) md:bottom-0 mt-8 flex items-center gap-3 border-t border-line bg-paper py-4">
      <button type="button" className="btn-primary" disabled={isSaving} onClick={onSave}>
        {isSaving ? t('common.saving') : t('common.save')}
      </button>
      {wasSaved ? <span className="text-sm text-basil">{t('stores.saved')}</span> : null}
      <ErrorAlert error={error} />
    </div>
  );
}
