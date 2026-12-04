import { startAhead } from '@mangia/contracts/dishes';
import type { Lang, TFunction } from '../i18n/translate';

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

const LOCALES: Record<Lang, string> = { hr: 'hr-HR', en: 'en-GB' };

const unit = (lang: Lang, name: 'day' | 'hour' | 'minute', value: number) =>
  new Intl.NumberFormat(LOCALES[lang], { style: 'unit', unit: name, unitDisplay: name === 'day' ? 'long' : 'short' }).format(value);

/** A duration to read, like "1 day 2 hr" or "45 min". */
export function formatDuration(minutes: number, lang: Lang): string {
  const days = Math.floor(minutes / MINUTES_PER_DAY);
  const hours = Math.floor((minutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  const parts = [
    days ? unit(lang, 'day', days) : '',
    hours ? unit(lang, 'hour', hours) : '',
    rest && !days ? unit(lang, 'minute', rest) : '',
  ];
  return parts.filter((part) => part !== '').join(' ') || unit(lang, 'minute', 0);
}

/** When to start something that takes `minutes` beyond cooking it ("Start the day before"), or null for no lead. */
export function startAheadText(minutes: number, lang: Lang, t: TFunction): string | null {
  const ahead = startAhead(minutes);
  if (!ahead) return null;
  if (ahead.kind === 'sameDay') return t('timing.startHoursAhead', { duration: formatDuration(ahead.minutes, lang) });
  return ahead.days === 1 ? t('timing.startDayBefore') : t('timing.startDaysAhead', { count: ahead.days });
}

/** By when to have something an ahead recipe uses ("Buy by the day before"), or null when it is needed on the day. */
export function buyByText(minutes: number, t: TFunction): string | null {
  const ahead = startAhead(minutes);
  if (ahead?.kind !== 'days') return null;
  return ahead.days === 1 ? t('timing.buyDayBefore') : t('timing.buyDaysAhead', { count: ahead.days });
}
