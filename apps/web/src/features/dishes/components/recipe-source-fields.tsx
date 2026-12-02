import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import type { RecipeSourceMode } from '../hooks/use-recipe-source';

type Props = {
  mode: RecipeSourceMode;
  onModeChange: (mode: RecipeSourceMode) => void;
  url: string;
  onUrlChange: (url: string) => void;
  text: string;
  onTextChange: (text: string) => void;
  canRead: boolean;
  isReading: boolean;
  isFilled: boolean;
  onRead: () => void;
  children: ReactNode;
};

const MODES: RecipeSourceMode[] = ['url', 'text'];

export function RecipeSourceFields(props: Props) {
  const t = useT();
  return (
    <form
      className="space-y-2 rounded-md border border-dashed border-line p-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (props.canRead) props.onRead();
      }}
    >
      <p className="font-semibold">{t('recipeSource.title')}</p>
      <p className="text-sm text-muted">{t('recipeSource.help')}</p>
      <div className="inline-flex rounded-md border border-line bg-surface p-1" role="tablist">
        {MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            role="tab"
            aria-selected={props.mode === mode}
            className={`rounded-md px-3 py-1 text-sm ${props.mode === mode ? 'bg-basil text-on-basil' : 'text-muted hover:text-ink'}`}
            onClick={() => {
              props.onModeChange(mode);
            }}
          >
            {t(mode === 'url' ? 'recipeSource.link' : 'recipeSource.paste')}
          </button>
        ))}
      </div>
      {props.mode === 'url' ? (
        <input
          className="input"
          type="url"
          aria-label={t('recipeSource.link')}
          placeholder={t('recipeSource.linkPlaceholder')}
          value={props.url}
          onChange={(event) => {
            props.onUrlChange(event.target.value);
          }}
        />
      ) : (
        <textarea
          className="input"
          rows={6}
          aria-label={t('recipeSource.paste')}
          placeholder={t('recipeSource.pastePlaceholder')}
          value={props.text}
          onChange={(event) => {
            props.onTextChange(event.target.value);
          }}
        />
      )}
      {props.children}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-ghost" disabled={!props.canRead}>
          {t(props.isReading ? 'recipeSource.reading' : 'recipeSource.read')}
        </button>
        {props.isReading ? <span className="text-sm text-muted">{t('recipeSource.readingHelp')}</span> : null}
        {props.isFilled ? <span className="text-sm text-muted">{t('recipeSource.filled')}</span> : null}
      </div>
    </form>
  );
}
