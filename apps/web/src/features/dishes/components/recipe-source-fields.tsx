import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import type { Lang } from '@mangia/contracts/common';
import type { RecipeSourceMode } from '../hooks/use-recipe-source';
import { RecipeAdjustmentsField } from './recipe-adjustments-field';
import { RecipeLanguagePicker } from './recipe-language-picker';

type Props = {
  mode: RecipeSourceMode;
  url: string;
  onUrlChange: (url: string) => void;
  text: string;
  onTextChange: (text: string) => void;
  language: Lang;
  onLanguageChange: (language: Lang) => void;
  adjustments: string;
  onAdjustmentsChange: (adjustments: string) => void;
  canRead: boolean;
  isReading: boolean;
  onRead: () => void;
  onBack: () => void;
  children: ReactNode;
};

/** The language to write the recipe in, then the link or the recipe text to read; reading fills in the new dish's form. */
export function RecipeSourceFields(props: Props) {
  const t = useT();
  const isUrl = props.mode === 'url';
  return (
    <form
      className="card space-y-3 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (props.canRead) props.onRead();
      }}
    >
      <RecipeLanguagePicker language={props.language} onChange={props.onLanguageChange} isDisabled={props.isReading} />
      <div>
        <label className="label" htmlFor="recipe-source">
          {t(isUrl ? 'newDish.fromLink' : 'newDish.fromText')}
        </label>
        <p className="text-sm text-muted">{t(isUrl ? 'recipeSource.linkHelp' : 'recipeSource.pasteHelp')}</p>
      </div>
      {isUrl ? (
        <input
          id="recipe-source"
          className="input"
          type="url"
          autoFocus
          placeholder={t('recipeSource.linkPlaceholder')}
          value={props.url}
          onChange={(event) => {
            props.onUrlChange(event.target.value);
          }}
        />
      ) : (
        <textarea
          id="recipe-source"
          className="input"
          rows={10}
          autoFocus
          placeholder={t('recipeSource.pastePlaceholder')}
          value={props.text}
          onChange={(event) => {
            props.onTextChange(event.target.value);
          }}
        />
      )}
      <RecipeAdjustmentsField value={props.adjustments} onChange={props.onAdjustmentsChange} isDisabled={props.isReading} />
      {props.children}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={!props.canRead}>
          {t(props.isReading ? 'recipeSource.reading' : 'recipeSource.read')}
        </button>
        <button type="button" className="btn-ghost" disabled={props.isReading} onClick={props.onBack}>
          {t('newDish.otherWay')}
        </button>
        {props.isReading ? <span className="text-sm text-muted">{t('recipeSource.readingHelp')}</span> : null}
      </div>
    </form>
  );
}
