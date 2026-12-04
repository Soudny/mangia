import { useRef } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { PhotoButton } from '@/shared/ui/photo-button';
import { useMethodEditor } from '../hooks/use-method-editor';
import { MethodPauseField } from './method-pause-field';
import { MethodText } from './method-text';

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (text: string) => void;
  /** Taller for a recipe's own page than inside the new dish form. */
  minHeight?: 'min-h-32' | 'min-h-40';
};

const TOOL = 'rounded-md px-2.5 py-1 text-sm font-semibold text-ink hover:bg-paper disabled:opacity-50';

/**
 * The method as plain text, with tools that write its steps, pauses and photos for the cook: no formatting, only
 * the numbered lines, `[wait …]` and photos the recipe page reads.
 */
export function MethodEditor({ id, label, value, onChange, minHeight = 'min-h-40' }: Props) {
  const t = useT();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const editor = useMethodEditor(textarea, value, onChange);
  return (
    <div>
      <div className="mb-1 flex flex-wrap items-end justify-between gap-2">
        <label className="label mb-0" htmlFor={id}>
          {label}
        </label>
        <div className="inline-flex rounded-md border border-line bg-surface p-0.5 text-xs" role="tablist">
          {[false, true].map((isPreview) => (
            <button
              key={String(isPreview)}
              type="button"
              role="tab"
              aria-selected={editor.isPreview === isPreview}
              className={`rounded px-2 py-0.5 ${editor.isPreview === isPreview ? 'bg-basil text-on-basil' : 'text-muted hover:text-ink'}`}
              onClick={() => {
                editor.showPreview(isPreview);
              }}
            >
              {t(isPreview ? 'methodEditor.preview' : 'methodEditor.write')}
            </button>
          ))}
        </div>
      </div>
      {editor.isPreview ? (
        <div className={`card ${minHeight} p-3`}>
          <MethodText instructions={value} photoActions={editor.photos.actions} />
        </div>
      ) : (
        <div className="rounded-md border border-line-strong bg-surface focus-within:border-basil focus-within:ring-2 focus-within:ring-basil/30">
          <div
            className="flex flex-wrap items-center gap-1 border-b border-line px-1.5 py-1"
            role="toolbar"
            aria-label={t('methodEditor.tools')}
          >
            <button type="button" className={TOOL} title={t('methodEditor.newStepHelp')} onClick={editor.newStep}>
              {t('methodEditor.newStep')}
            </button>
            <button type="button" className={TOOL} title={t('methodEditor.numberStepsHelp')} onClick={editor.numberSteps}>
              {t('methodEditor.numberSteps')}
            </button>
            <span className="mx-1 h-5 w-px bg-line" aria-hidden />
            <button
              type="button"
              className={TOOL}
              title={t('methodEditor.pauseHelp')}
              aria-expanded={editor.pause !== null}
              onClick={editor.openPause}
            >
              {t('methodEditor.pause')}
            </button>
            <PhotoButton className={TOOL} isBusy={editor.photos.isUploading} onFile={editor.photos.add}>
              {t(editor.photos.isUploading ? 'photos.uploading' : 'methodEditor.photo')}
            </PhotoButton>
          </div>
          {editor.pause ? <MethodPauseField pause={editor.pause} /> : null}
          <textarea
            ref={textarea}
            id={id}
            className={`block w-full resize-y rounded-b-md bg-transparent px-3 py-2 font-[inherit] leading-relaxed text-ink placeholder:text-muted focus:outline-none ${minHeight}`}
            placeholder={t('methodEditor.placeholder')}
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            onKeyDown={editor.onKeyDown}
          />
        </div>
      )}
      <p className="mt-1 text-xs text-muted">{t('methodEditor.help')}</p>
      <ErrorAlert error={editor.photos.error} />
    </div>
  );
}
