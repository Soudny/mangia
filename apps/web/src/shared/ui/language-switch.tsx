import { LANGS } from '../i18n/translate';
import { useI18n } from '../i18n/use-i18n';

type Props = { className?: string };

export function LanguageSwitch({ className = '' }: Props) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className={`inline-flex rounded-md border border-line p-0.5 text-xs ${className}`} role="group" aria-label={t('nav.language')}>
      {LANGS.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={lang === option}
          title={t(`languages.${option}`)}
          className={`rounded-md px-2 py-0.5 uppercase ${lang === option ? 'bg-basil text-on-basil' : 'text-muted hover:text-ink'}`}
          onClick={() => {
            setLang(option);
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
