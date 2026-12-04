import { useI18n } from '../i18n/use-i18n';
import { buyByText, formatDuration, startAheadText } from './format-duration';

/** The timing texts in the cook's language. */
export function useTimingText() {
  const { lang, t } = useI18n();
  return {
    duration: (minutes: number) => formatDuration(minutes, lang),
    startAhead: (minutes: number) => startAheadText(minutes, lang, t),
    buyBy: (minutes: number) => buyByText(minutes, t),
  };
}
