import { LANGS, useI18n } from '../i18n/i18n';

export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className={`inline-flex rounded-md border border-line p-0.5 text-xs ${className}`} role="group" aria-label={t('nav.language')}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          title={t(`languages.${l}`)}
          className={`rounded-md px-2 py-0.5 uppercase ${lang === l ? 'bg-basil text-on-basil' : 'text-muted hover:text-ink'}`}
          onClick={() => setLang(l)}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
