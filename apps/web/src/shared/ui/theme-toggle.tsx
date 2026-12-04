import { useT } from '../i18n/use-i18n';
import { useTheme } from '../theme/use-theme';

// Lucide's sun and moon, drawn inline at the guide's 1.75px stroke.
const SUN = [
  'M12 2v2',
  'M12 20v2',
  'm4.93 4.93 1.41 1.41',
  'm17.66 17.66 1.41 1.41',
  'M2 12h2',
  'M20 12h2',
  'm6.34 17.66-1.41 1.41',
  'm19.07 4.93-1.41 1.41',
];
const MOON = 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z';

type Props = { className?: string };

/** Switches between the light theme, the default, and dark; it shows what a press switches to. */
export function ThemeToggle({ className = '' }: Props) {
  const t = useT();
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      aria-pressed={isDark}
      aria-label={t('nav.darkMode')}
      title={isDark ? t('nav.useLight') : t('nav.useDark')}
      className={`inline-flex size-7 items-center justify-center rounded-md border border-line text-muted hover:text-ink ${className}`}
      onClick={() => {
        setTheme(isDark ? 'light' : 'dark');
      }}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            {SUN.map((ray) => (
              <path key={ray} d={ray} />
            ))}
          </>
        ) : (
          <path d={MOON} />
        )}
      </svg>
    </button>
  );
}
