import { useT } from '@/shared/i18n/use-i18n';
import { LANGS, type Lang } from '@mangia/contracts/common';

type Props = { language: Lang; onChange: (language: Lang) => void; isDisabled: boolean };

/** Which language a read recipe is written in: Croatian or English, translated when the source is in the other. */
export function RecipeLanguagePicker({ language, onChange, isDisabled }: Props) {
  const t = useT();
  return (
    <fieldset>
      <legend className="label">{t('recipeSource.language')}</legend>
      <div className="inline-flex rounded-md border border-line p-0.5 text-sm" role="radiogroup">
        {LANGS.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            lang={option}
            aria-checked={language === option}
            disabled={isDisabled}
            className={`rounded-md px-3 py-1 ${language === option ? 'bg-basil font-semibold text-on-basil' : 'text-muted hover:text-ink'}`}
            onClick={() => {
              onChange(option);
            }}
          >
            {t(`languages.${option}`)}
          </button>
        ))}
      </div>
      <p className="mt-1 text-sm text-muted">{t('recipeSource.languageHelp')}</p>
    </fieldset>
  );
}
