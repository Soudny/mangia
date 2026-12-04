import { useT } from '@/shared/i18n/use-i18n';
import type { MethodEditorState } from '../hooks/use-method-editor';

type Props = { pause: NonNullable<MethodEditorState['pause']> };

/** How long to wait after the cursor's step, written as 30m, 2h or 1d. */
export function MethodPauseField({ pause }: Props) {
  const t = useT();
  const hasText = pause.text.trim() !== '';
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line bg-basil-soft px-3 py-2 text-sm">
      <label htmlFor="method-pause">{t('methodEditor.pauseLabel')}</label>
      <input
        id="method-pause"
        className="input w-28 py-1"
        placeholder={t('timing.makeAheadPlaceholder')}
        aria-invalid={hasText ? !pause.isValid : false}
        autoFocus
        value={pause.text}
        onChange={(event) => {
          pause.change(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            pause.add();
          }
          if (event.key === 'Escape') pause.close();
        }}
      />
      <button type="button" className="btn-primary px-2.5 py-1" disabled={!pause.isValid} onClick={pause.add}>
        {t('methodEditor.addPause')}
      </button>
      <button type="button" className="btn-ghost px-2.5 py-1" onClick={pause.remove}>
        {t('methodEditor.removePause')}
      </button>
      <button type="button" className="btn-ghost px-2.5 py-1" onClick={pause.close}>
        {t('common.cancel')}
      </button>
      <span className={`w-full text-xs ${hasText && !pause.isValid ? 'text-danger' : 'text-muted'}`}>
        {t(hasText && !pause.isValid ? 'methodEditor.pauseInvalid' : 'methodEditor.pauseFieldHelp')}
      </span>
    </div>
  );
}
